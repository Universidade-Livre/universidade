import "server-only";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  tags: string[];
}

interface CacheGetOptions<T> {
  ttlMs: number;
  tags: string[];
  loader: () => Promise<T>;
}

/**
 * Bounded in-memory LRU + TTL cache with singleflight in-flight deduplication
 * and generation-safe tag invalidation.
 */
export class MemoryCache {
  private readonly entries = new Map<string, CacheEntry<unknown>>();
  private readonly inflight = new Map<string, Promise<unknown>>();
  private readonly tagVersions = new Map<string, number>();
  private readonly maxEntries: number;
  private readonly now: () => number;

  constructor(options?: { maxEntries?: number; now?: () => number }) {
    this.maxEntries = Math.max(1, options?.maxEntries ?? 500);
    this.now = options?.now ?? Date.now;
  }

  get size(): number {
    return this.entries.size;
  }

  get<T>(key: string): { hit: true; value: T } | { hit: false } {
    const entry = this.entries.get(key);
    if (!entry) {
      return { hit: false };
    }

    if (entry.expiresAt <= this.now()) {
      this.entries.delete(key);
      return { hit: false };
    }

    // Refresh insertion order to preserve LRU semantics.
    this.entries.delete(key);
    this.entries.set(key, entry);

    return { hit: true, value: entry.value as T };
  }

  set<T>(key: string, value: T, ttlMs: number, tags: string[]): void {
    if (ttlMs <= 0) {
      this.entries.delete(key);
      return;
    }

    if (this.entries.has(key)) {
      this.entries.delete(key);
    } else if (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey !== undefined) {
        this.entries.delete(oldestKey);
      }
    }

    const expiresAt = Number.isFinite(ttlMs) ? this.now() + ttlMs : Infinity;
    this.entries.set(key, { value, expiresAt, tags });
  }

  async getOrLoad<T>(key: string, options: CacheGetOptions<T>): Promise<T> {
    const cached = this.get<T>(key);
    if (cached.hit) {
      return cached.value;
    }

    const existingPromise = this.inflight.get(key);
    if (existingPromise) {
      return (await existingPromise) as T;
    }

    const snapshotVersions = options.tags.map((tag) => [
      tag,
      this.tagVersions.get(tag) ?? 0,
    ] as const);

    const loadPromise = options
      .loader()
      .then((value) => {
        const wasInvalidated = snapshotVersions.some(
          ([tag, version]) => (this.tagVersions.get(tag) ?? 0) !== version,
        );
        if (!wasInvalidated) {
          this.set(key, value, options.ttlMs, options.tags);
        }
        return value;
      })
      .finally(() => {
        if (this.inflight.get(key) === loadPromise) {
          this.inflight.delete(key);
        }
      });

    this.inflight.set(key, loadPromise);
    return await loadPromise;
  }

  invalidateTags(tags: ReadonlyArray<string>): number {
    if (tags.length === 0) {
      return 0;
    }

    const tagSet = new Set(tags);
    for (const tag of tagSet) {
      this.tagVersions.set(tag, (this.tagVersions.get(tag) ?? 0) + 1);
    }

    let removed = 0;
    for (const [key, entry] of this.entries) {
      if (entry.tags.some((tag) => tagSet.has(tag))) {
        this.entries.delete(key);
        removed += 1;
      }
    }

    return removed;
  }

  clear(): void {
    this.entries.clear();
    this.inflight.clear();
  }
}
