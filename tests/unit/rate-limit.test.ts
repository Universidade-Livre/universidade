import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  buildRateLimitErrorResponse,
  rateLimit,
  rateLimitIdentifier,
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
    expect(errorResponse.headers.get("X-RateLimit-Limit")).toBe("2");
    expect(errorResponse.headers.get("Retry-After")).toBeTruthy();
  });
});
