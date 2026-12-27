import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  buildRateLimitErrorResponse,
  hashRateLimitKey,
  rateLimit,
  rateLimitIdentifier,
  resetRateLimit,
  withRateLimit,
} from "@/server/security/rate-limit";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("rate-limit", () => {
  it("extracts client IP safely from proxy headers, skips private hops, prevents left-spoofing, and normalizes IPv6 /64", () => {
    expect(
      rateLimitIdentifier(
        new Headers({ "x-forwarded-for": "203.0.113.10, 10.0.0.1" }),
      ),
    ).toBe("203.0.113.10");

    // Leftmost spoofed IP is ignored when a public proxy-appended IP exists on the right.
    expect(
      rateLimitIdentifier(
        new Headers({ "x-forwarded-for": "198.51.100.1, 203.0.113.5" }),
      ),
    ).toBe("203.0.113.5");

    // cf-connecting-ip is ignored unless TRUST_CLOUDFLARE_PROXY=true.
    expect(
      rateLimitIdentifier(
        new Headers({
          "cf-connecting-ip": "192.0.2.5",
          "x-forwarded-for": "203.0.113.10",
        }),
      ),
    ).toBe("203.0.113.10");

    vi.stubEnv("TRUST_CLOUDFLARE_PROXY", "true");
    expect(
      rateLimitIdentifier(
        new Headers({
          "cf-connecting-ip": "192.0.2.5",
          "x-forwarded-for": "203.0.113.10",
        }),
      ),
    ).toBe("192.0.2.5");
    vi.unstubAllEnvs();

    expect(
      rateLimitIdentifier(
        new Headers({
          "x-vercel-forwarded-for": "198.51.100.42",
          "x-forwarded-for": "203.0.113.10",
        }),
      ),
    ).toBe("198.51.100.42");

    expect(
      rateLimitIdentifier(
        new Headers({ "x-forwarded-for": "   ", "x-real-ip": "198.51.100.7" }),
      ),
    ).toBe("198.51.100.7");

    // IPv6 addresses collapse to their /64 prefix.
    expect(
      rateLimitIdentifier(
        new Headers({ "x-real-ip": "2001:0db8:0001:0002:abcd::1" }),
      ),
    ).toBe("2001:db8:1:2::/64");

    // Invalid/malformed values fall back to "unknown".
    const malformedHeaders: Pick<Headers, "get"> = {
      get: (name: string) =>
        name === "x-real-ip" ? `not-an-ip\r\n${"a".repeat(100)}` : null,
    };
    expect(rateLimitIdentifier(malformedHeaders)).toBe("unknown");
    expect(rateLimitIdentifier(new Headers())).toBe("unknown");
  });

  it("hashes sensitive keys deterministically with HMAC without exposing raw input", () => {
    const email = "usuario@exemplo.com";
    const hashA = hashRateLimitKey(email);
    const hashB = hashRateLimitKey(email);
    const hashC = hashRateLimitKey("outro@exemplo.com");

    expect(hashA).toBe(hashB);
    expect(hashA).not.toBe(hashC);
    expect(hashA).toHaveLength(32);
    expect(hashA).not.toContain(email);
  });

  it("consumes upfront and resets cleanly on success", async () => {
    const options = {
      namespace: "test:unit:failure-limit",
      identifier: `acct-${Date.now()}`,
      limit: 2,
      windowInSeconds: 60,
    };

    expect((await rateLimit(options)).allowed).toBe(true);
    expect((await rateLimit(options)).allowed).toBe(true);
    expect((await rateLimit(options)).allowed).toBe(false);

    await resetRateLimit(options);
    const afterReset = await rateLimit(options);
    expect(afterReset.allowed).toBe(true);
    expect(afterReset.remaining).toBe(1);
  });

  it("allows requests within limit and blocks once exceeded", async () => {
    const options = {
      namespace: "test:unit:limiter",
      identifier: `user-${Date.now()}`,
      limit: 2,
      windowInSeconds: 60,
    };

    const first = await rateLimit(options);
    const second = await rateLimit(options);
    const third = await rateLimit(options);

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterInSeconds).toBeGreaterThanOrEqual(1);

    const errorResponse = buildRateLimitErrorResponse(third);
    expect(errorResponse.status).toBe(429);
    expect(errorResponse.headers.get("Cache-Control")).toBe("no-store");
    expect(errorResponse.headers.get("X-RateLimit-Limit")).toBe("2");
    expect(errorResponse.headers.get("Retry-After")).toBeTruthy();
  });

  it("wraps route handlers with rate limit headers and blocks after limit", async () => {
    const request = new Request("http://localhost/api/test", {
      headers: {
        "x-real-ip": `198.51.100.${Math.floor(Math.random() * 200) + 1}`,
      },
    });
    const options = {
      namespace: `test:wrapper:${Date.now()}`,
      limit: 1,
      windowInSeconds: 60,
    };

    const allowedResponse = await withRateLimit(
      request,
      options,
      () => new Response("ok", { status: 200 }),
    );
    expect(allowedResponse.status).toBe(200);
    expect(allowedResponse.headers.get("X-RateLimit-Limit")).toBe("1");
    expect(allowedResponse.headers.get("X-RateLimit-Remaining")).toBe("0");

    const blockedResponse = await withRateLimit(
      request,
      options,
      () => new Response("ok", { status: 200 }),
    );
    expect(blockedResponse.status).toBe(429);
  });
});
