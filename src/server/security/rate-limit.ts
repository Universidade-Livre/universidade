import "server-only";

import { CACHE_CONTROL } from "@/server/services/cache";
import { env } from "@/shared/lib/env";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import {
  RateLimiterAbstract,
  RateLimiterMemory,
  RateLimiterPostgres,
  RateLimiterRes,
} from "rate-limiter-flexible";

export interface RateLimit {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterInSeconds: number;
  resetAtUnix: number;
}

const MAX_IDENTIFIER_LENGTH = 64;
const MAX_MEMORY_KEYS = 10_000;

const memoryLimiterMap = new Map<string, RateLimiterMemory>();
const memoryKeyOrder = new Map<string, Set<string>>();
const postgresLimiterMap = new Map<string, Promise<RateLimiterAbstract>>();

export const hashRateLimitKey = (raw: string): string =>
  createHmac("sha256", env.BETTER_AUTH_SECRET)
    .update(raw)
    .digest("hex")
    .slice(0, 32);

const sanitizeControlChars = (value: string | undefined): string => {
  if (!value) {
    return "";
  }
  return value.replace(/[\r\n\0]/g, "").trim().slice(0, MAX_IDENTIFIER_LENGTH);
};

const isPrivateOrLoopbackIp = (ip: string): boolean => {
  if (ip === "::1" || ip === "0.0.0.0") {
    return true;
  }

  if (isIP(ip) === 4) {
    if (
      ip.startsWith("10.") ||
      ip.startsWith("127.") ||
      ip.startsWith("169.254.") ||
      ip.startsWith("192.168.")
    ) {
      return true;
    }
    const secondOctet = Number(ip.split(".")[1]);
    return ip.startsWith("172.") && secondOctet >= 16 && secondOctet <= 31;
  }

  const lower = ip.toLowerCase();
  return (
    lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("fe80:")
  );
};

const normalizeIp = (raw: string | undefined): string | null => {
  let candidate = sanitizeControlChars(raw);
  if (!candidate) {
    return null;
  }

  if (candidate.startsWith("[")) {
    const closingIdx = candidate.indexOf("]");
    if (closingIdx > 0) {
      candidate = candidate.slice(1, closingIdx);
    }
  } else if (isIP(candidate) === 0 && candidate.includes(":")) {
    const lastColon = candidate.lastIndexOf(":");
    const possibleIpv4 = candidate.slice(0, lastColon);
    if (isIP(possibleIpv4) === 4) {
      candidate = possibleIpv4;
    }
  }

  if (candidate.toLowerCase().startsWith("::ffff:")) {
    const mapped = candidate.slice(7);
    if (isIP(mapped) === 4) {
      candidate = mapped;
    }
  }

  const version = isIP(candidate);
  if (version === 4) {
    return candidate;
  }

  if (version === 6) {
    const [left = "", right = ""] = candidate.toLowerCase().split("::");
    const leftParts = left ? left.split(":").filter(Boolean) : [];
    const rightParts = right ? right.split(":").filter(Boolean) : [];
    const missing = Math.max(8 - leftParts.length - rightParts.length, 0);
    const expanded = [
      ...leftParts,
      ...Array.from({ length: missing }, () => "0"),
      ...rightParts,
    ];
    const prefix = expanded
      .slice(0, 4)
      .map((part) => part.replace(/^0+/, "") || "0")
      .join(":");
    return `${prefix}::/64`;
  }

  return null;
};

const extractFromForwardedFor = (headerValue: string | null): string | null => {
  if (!headerValue) {
    return null;
  }

  const parts = headerValue.split(",");
  let fallbackValid: string | null = null;

  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const normalized = normalizeIp(parts[i]);
    if (!normalized) {
      continue;
    }
    if (!isPrivateOrLoopbackIp(normalized)) {
      return normalized;
    }
    if (!fallbackValid) {
      fallbackValid = normalized;
    }
  }

  return fallbackValid;
};

const buildLimiterKey = (options: {
  namespace: string;
  limit: number;
  windowInSeconds: number;
}): string =>
  `${options.namespace}:${options.limit}:${options.windowInSeconds}`.toLowerCase();

const getMemoryLimiter = (
  limiterKey: string,
  options: { namespace: string; limit: number; windowInSeconds: number },
): RateLimiterMemory => {
  let limiter = memoryLimiterMap.get(limiterKey);
  if (!limiter) {
    limiter = new RateLimiterMemory({
      keyPrefix: `rate-limit:${options.namespace}`,
      points: options.limit,
      duration: options.windowInSeconds,
    });
    memoryLimiterMap.set(limiterKey, limiter);
  }
  return limiter;
};

const enforceMemoryKeyCap = (
  limiterKey: string,
  limiter: RateLimiterMemory,
  identifier: string,
): void => {
  let keys = memoryKeyOrder.get(limiterKey);
  if (!keys) {
    keys = new Set<string>();
    memoryKeyOrder.set(limiterKey, keys);
  }

  if (keys.has(identifier)) {
    keys.delete(identifier);
    keys.add(identifier);
    return;
  }

  while (keys.size >= MAX_MEMORY_KEYS) {
    const oldest = keys.values().next().value;
    if (oldest === undefined) {
      break;
    }
    keys.delete(oldest);
    void limiter.delete(oldest).catch(() => {});
  }

  keys.add(identifier);
};

const getLimiter = async (
  limiterKey: string,
  options: { namespace: string; limit: number; windowInSeconds: number },
): Promise<{ limiter: RateLimiterAbstract; isMemory: boolean }> => {
  if (env.RATE_LIMIT_STORE !== "postgres") {
    return {
      limiter: getMemoryLimiter(limiterKey, options),
      isMemory: true,
    };
  }

  let pendingLimiter = postgresLimiterMap.get(limiterKey);
  if (!pendingLimiter) {
    pendingLimiter = (async () => {
      const { pgPool } = await import("@/server/db/client");
      return await new Promise<RateLimiterAbstract>((resolve, reject) => {
        const pgLimiter = new RateLimiterPostgres(
          {
            storeClient: pgPool,
            tableName: "rate_limits",
            keyPrefix: `rate-limit:${options.namespace}`,
            points: options.limit,
            duration: options.windowInSeconds,
            clearExpiredByTimeout: true,
          },
          (err) => {
            if (err) {
              reject(err);
              return;
            }
            resolve(pgLimiter);
          },
        );
      });
    })();
    postgresLimiterMap.set(limiterKey, pendingLimiter);
  }

  try {
    return { limiter: await pendingLimiter, isMemory: false };
  } catch (err) {
    postgresLimiterMap.delete(limiterKey);
    console.error(
      "[rate-limit] Failed to initialize Postgres rate limiter, falling back to memory:",
      err instanceof Error ? err.message : "unknown",
    );
    return {
      limiter: getMemoryLimiter(limiterKey, options),
      isMemory: true,
    };
  }
};

export const rateLimitIdentifier = (headers: Pick<Headers, "get">): string => {
  if (process.env.TRUST_CLOUDFLARE_PROXY === "true") {
    const cfIp = normalizeIp(headers.get("cf-connecting-ip") ?? undefined);
    if (cfIp) {
      return cfIp;
    }
  }

  const vercelIp = extractFromForwardedFor(
    headers.get("x-vercel-forwarded-for"),
  );
  if (vercelIp) {
    return vercelIp;
  }

  if (process.env.VERCEL !== "1") {
    const forwardedIp = extractFromForwardedFor(
      headers.get("x-forwarded-for"),
    );
    if (forwardedIp) {
      return forwardedIp;
    }
  }

  const realIp = normalizeIp(headers.get("x-real-ip") ?? undefined);
  return realIp ?? "unknown";
};

export const resetRateLimit = async (options: {
  namespace: string;
  identifier: string;
  limit: number;
  windowInSeconds: number;
}): Promise<void> => {
  const limiterKey = buildLimiterKey(options);
  const { limiter, isMemory } = await getLimiter(limiterKey, options);

  try {
    await limiter.delete(options.identifier);
    if (isMemory) {
      memoryKeyOrder.get(limiterKey)?.delete(options.identifier);
    }
  } catch (error) {
    console.error(
      "[rate-limit] Unexpected reset error:",
      error instanceof Error ? error.message : "unknown",
    );
  }
};

export const rateLimit = async (options: {
  namespace: string;
  identifier: string;
  limit: number;
  windowInSeconds: number;
}): Promise<RateLimit> => {
  const limiterKey = buildLimiterKey(options);
  const { limiter, isMemory } = await getLimiter(limiterKey, options);

  if (isMemory && limiter instanceof RateLimiterMemory) {
    enforceMemoryKeyCap(limiterKey, limiter, options.identifier);
  }

  try {
    const result: RateLimiterRes = await limiter.consume(options.identifier);
    const msBeforeNext = Math.max(
      result.msBeforeNext ?? options.windowInSeconds * 1000,
      0,
    );
    return {
      allowed: true,
      limit: options.limit,
      remaining: Math.max(result.remainingPoints ?? 0, 0),
      retryAfterInSeconds: 0,
      resetAtUnix: Math.floor((Date.now() + msBeforeNext) / 1000),
    };
  } catch (error) {
    if (error instanceof RateLimiterRes) {
      const msBeforeNext = Math.max(
        error.msBeforeNext ?? options.windowInSeconds * 1000,
        0,
      );
      return {
        allowed: false,
        limit: options.limit,
        remaining: Math.max(error.remainingPoints ?? 0, 0),
        retryAfterInSeconds: Math.max(Math.ceil(msBeforeNext / 1000), 1),
        resetAtUnix: Math.floor((Date.now() + msBeforeNext) / 1000),
      };
    }

    console.error(
      "[rate-limit] Unexpected consume error:",
      error instanceof Error ? error.message : "unknown",
    );
    return {
      allowed: true,
      limit: options.limit,
      remaining: options.limit,
      retryAfterInSeconds: 0,
      resetAtUnix: Math.floor(Date.now() / 1000) + options.windowInSeconds,
    };
  }
};

export const buildRateLimitResponse = (
  response: Response,
  ratelimit: RateLimit,
): Response => {
  const responseWithHeaders = new Response(response.body, response);
  responseWithHeaders.headers.set("X-RateLimit-Limit", String(ratelimit.limit));
  responseWithHeaders.headers.set(
    "X-RateLimit-Remaining",
    String(ratelimit.remaining),
  );
  responseWithHeaders.headers.set(
    "X-RateLimit-Reset",
    String(ratelimit.resetAtUnix),
  );
  return responseWithHeaders;
};

export const buildRateLimitErrorResponse = (ratelimit: RateLimit): Response => {
  const headers = new Headers();
  headers.set("X-RateLimit-Limit", String(ratelimit.limit));
  headers.set("X-RateLimit-Remaining", String(ratelimit.remaining));
  headers.set("X-RateLimit-Reset", String(ratelimit.resetAtUnix));
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", CACHE_CONTROL.noStore);
  headers.set(
    "Retry-After",
    String(Math.max(ratelimit.retryAfterInSeconds, 1)),
  );

  return new Response(
    JSON.stringify({
      error: "Muitas requisições. Tente novamente em alguns instantes.",
    }),
    { status: 429, headers },
  );
};

export const withRateLimit = async (
  request: Request,
  options: {
    namespace: string;
    limit: number;
    windowInSeconds: number;
  },
  handler: () => Promise<Response> | Response,
): Promise<Response> => {
  const ratelimit = await rateLimit({
    namespace: options.namespace,
    identifier: rateLimitIdentifier(request.headers),
    limit: options.limit,
    windowInSeconds: options.windowInSeconds,
  });

  if (!ratelimit.allowed) {
    return buildRateLimitErrorResponse(ratelimit);
  }

  const response = await handler();
  return buildRateLimitResponse(response, ratelimit);
};
