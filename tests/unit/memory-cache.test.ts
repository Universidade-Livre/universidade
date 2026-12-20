import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { MemoryCache } from "@/server/services/memory-cache";

describe("MemoryCache", () => {
  it("caches values until TTL expires", async () => {
    let now = 1_000;
    const cache = new MemoryCache({ maxEntries: 10, now: () => now });
    const loader = vi.fn(async () => "course-data");

    const first = await cache.getOrLoad("courses", {
      ttlMs: 5_000,
      tags: ["course"],
      loader,
    });
    expect(first).toBe("course-data");
    expect(loader).toHaveBeenCalledTimes(1);

    now = 5_999;
    const second = await cache.getOrLoad("courses", {
      ttlMs: 5_000,
      tags: ["course"],
      loader,
    });
    expect(second).toBe("course-data");
    expect(loader).toHaveBeenCalledTimes(1);

    now = 6_000;
    const third = await cache.getOrLoad("courses", {
      ttlMs: 5_000,
      tags: ["course"],
      loader,
    });
    expect(third).toBe("course-data");
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("evicts least-recently-used entries when maxEntries is reached", () => {
    const cache = new MemoryCache({ maxEntries: 2 });

    cache.set("a", 1, 10_000, ["t"]);
    cache.set("b", 2, 10_000, ["t"]);
    // Touch "a" so "b" becomes least recently used.
    expect(cache.get("a")).toEqual({ hit: true, value: 1 });

    cache.set("c", 3, 10_000, ["t"]);

    expect(cache.get("a")).toEqual({ hit: true, value: 1 });
    expect(cache.get("b")).toEqual({ hit: false });
    expect(cache.get("c")).toEqual({ hit: true, value: 3 });
  });

  it("coalesces concurrent misses for the same key (singleflight)", async () => {
    const cache = new MemoryCache({ maxEntries: 10 });
    let resolveLoader!: (value: string) => void;
    const loader = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveLoader = resolve;
        }),
    );

    const p1 = cache.getOrLoad("k1", { ttlMs: 10_000, tags: ["course"], loader });
    const p2 = cache.getOrLoad("k1", { ttlMs: 10_000, tags: ["course"], loader });
    const p3 = cache.getOrLoad("k1", { ttlMs: 10_000, tags: ["course"], loader });

    expect(loader).toHaveBeenCalledTimes(1);
    resolveLoader("loaded");

    expect(await Promise.all([p1, p2, p3])).toEqual([
      "loaded",
      "loaded",
      "loaded",
    ]);
  });

  it("does not cache rejected promises and clears inflight state", async () => {
    const cache = new MemoryCache({ maxEntries: 10 });
    const loader = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("db down"))
      .mockResolvedValueOnce("recovered");

    await expect(
      cache.getOrLoad("k1", { ttlMs: 10_000, tags: ["course"], loader }),
    ).rejects.toThrow("db down");

    const retry = await cache.getOrLoad("k1", {
      ttlMs: 10_000,
      tags: ["course"],
      loader,
    });
    expect(retry).toBe("recovered");
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("invalidates by tag and prevents stale in-flight writes from repopulating", async () => {
    const cache = new MemoryCache({ maxEntries: 10 });
    let resolveFirst!: (value: string) => void;

    cache.set("subject:1", "s1", 10_000, ["subject"]);
    cache.set("course:all", "c1", 10_000, ["course"]);

    const pending = cache.getOrLoad("subject:2", {
      ttlMs: 10_000,
      tags: ["subject"],
      loader: () =>
        new Promise<string>((resolve) => {
          resolveFirst = resolve;
        }),
    });

    const removed = cache.invalidateTags(["subject"]);
    expect(removed).toBe(1);
    expect(cache.get("subject:1")).toEqual({ hit: false });
    expect(cache.get("course:all")).toEqual({ hit: true, value: "c1" });

    resolveFirst("stale-s2");
    expect(await pending).toBe("stale-s2");
    // Must NOT have been stored after invalidation.
    expect(cache.get("subject:2")).toEqual({ hit: false });
  });

  it("caches null results (negative caching) cleanly", async () => {
    const cache = new MemoryCache({ maxEntries: 10 });
    const loader = vi.fn(async () => null);

    expect(
      await cache.getOrLoad("missing", {
        ttlMs: 10_000,
        tags: ["subject"],
        loader,
      }),
    ).toBeNull();
    expect(
      await cache.getOrLoad("missing", {
        ttlMs: 10_000,
        tags: ["subject"],
        loader,
      }),
    ).toBeNull();
    expect(loader).toHaveBeenCalledTimes(1);
  });
});
