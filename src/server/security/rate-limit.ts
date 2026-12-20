import "server-only";

import { CACHE_CONTROL } from "@/server/services/cache";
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

const memoryLimiterMap = new Map<string, RateLimiterMemory>();
const postgresLimiterMap = new Map<string, Promise<RateLimiterAbstract>>();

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

const getLimiter = async (
  limiterKey: string,
  options: { namespace: string; limit: number; windowInSeconds: number },
): Promise<RateLimiterAbstract> => {
  if (process.env.RATE_LIMIT_STORE !== "postgres") {
    return getMemoryLimiter(limiterKey, options);
  }

  let pendingLimiter = postgresLimiterMap.get(limiterKey);
  if (!pendingLimiter) {
    pendingLimiter = (async () => {
      const { pgPool } = await import("@/server/db/client");
      return await new Promise<RateLimiterAbstract>((resolve) => {
        const pgLimiter = new RateLimiterPostgres(
          {
            storeClient: pgPool,
            tableName: "rate_limits",
            keyPrefix: `rate-limit:${options.namespace}`,
            points: options.limit,
            duration: options.windowInSeconds,
          },
          (err) => {
            if (err) {
              resolve(getMemoryLimiter(limiterKey, options));
              return;
            }
            resolve(pgLimiter);
          },
        );
      });
    })();
    postgresLimiterMap.set(limiterKey, pendingLimiter);
  }

  return await pendingLimiter;
};

export const rateLimitIdentifier = (headers: Pick<Headers, "get">): string => {
  const forwardedFor: string | undefined = headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();

  const realIp: string | undefined = headers.get("x-real-ip")?.trim();
  return forwardedFor || realIp || "unknown";
};

export const rateLimit = async (
  options: {
    namespace: string;
    identifier: string;
    limit: number;
    windowInSeconds: number;
  },
): Promise<RateLimit> => {
  const limiterKey: string = `${options.namespace}:${options.limit}:${options.windowInSeconds}`.toLowerCase();
  const limiter = await getLimiter(limiterKey, options);

  try {
    const result: RateLimiterRes = await limiter.consume(options.identifier);
    const msBeforeNext: number = Math.max(result.msBeforeNext ?? options.windowInSeconds * 1000, 0);
    return {
      allowed: true,
      limit: options.limit,
      remaining: Math.max(result.remainingPoints ?? 0, 0),
      retryAfterInSeconds: 0,
      resetAtUnix: Math.floor((Date.now() + msBeforeNext) / 1000),
    };
  } catch (error) {
    if (error instanceof RateLimiterRes) {
      const msBeforeNext: number = Math.max(error.msBeforeNext ?? options.windowInSeconds * 1000, 0);
      return {
        allowed: false,
        limit: options.limit,
        remaining: Math.max(error.remainingPoints ?? 0, 0),
        retryAfterInSeconds: Math.max(Math.ceil(msBeforeNext / 1000), 1),
        resetAtUnix: Math.floor((Date.now() + msBeforeNext) / 1000),
      };
    }

    return {
      allowed: true,
      limit: options.limit,
      remaining: options.limit,
      retryAfterInSeconds: 0,
      resetAtUnix: Math.floor(Date.now() / 1000) + options.windowInSeconds,
    };
  }
};

export const buildRateLimitResponse = (response: Response, ratelimit: RateLimit): Response => {
  const responseWithHeaders: Response = new Response(response.body, response);
  responseWithHeaders.headers.set("X-RateLimit-Limit", String(ratelimit.limit));
  responseWithHeaders.headers.set("X-RateLimit-Remaining", String(ratelimit.remaining));
  responseWithHeaders.headers.set("X-RateLimit-Reset", String(ratelimit.resetAtUnix));
  return responseWithHeaders;
};

export const buildRateLimitErrorResponse = (ratelimit: RateLimit): Response => {
  const headers: Headers = new Headers();
  headers.set("X-RateLimit-Limit", String(ratelimit.limit));
  headers.set("X-RateLimit-Remaining", String(ratelimit.remaining));
  headers.set("X-RateLimit-Reset", String(ratelimit.resetAtUnix));
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", CACHE_CONTROL.noStore);
  headers.set("Retry-After", String(Math.max(ratelimit.retryAfterInSeconds, 1)));

  return new Response(
    JSON.stringify({ error: "Muitas requisições. Tente novamente em alguns instantes." }),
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
