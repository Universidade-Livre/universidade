import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  buildRateLimitErrorResponse,
  rateLimit,
  rateLimitIdentifier,
  withRateLimit,
} from "@/server/security/rate-limit";

describe("rate-limit", () => {
  it("extracts client IP from x-forwarded-for, falls back to x-real-ip, and handles empty strings", () => {
    expect(
      rateLimitIdentifier(
        new Headers({ "x-forwarded-for": "203.0.113.10, 10.0.0.1" }),
      ),
    ).toBe("203.0.113.10");

    expect(
      rateLimitIdentifier(
        new Headers({ "x-forwarded-for": "   ", "x-real-ip": "198.51.100.7" }),
      ),
    ).toBe("198.51.100.7");

    expect(rateLimitIdentifier(new Headers())).toBe("unknown");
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
      headers: { "x-real-ip": `198.51.100.${Math.floor(Math.random() * 200) + 1}` },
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
