import "server-only";

import { MemoryCache } from "@/server/services/memory-cache";
import { env } from "@/shared/lib/env";
import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";

const DEFAULT_MEMORY_TTL_MS = 5 * 60 * 1000;
const DEFAULT_DEV_MEMORY_TTL_MS = 5 * 60 * 1000;
const DEFAULT_MAX_ENTRIES = 250;

export interface CachedQueryOptions {
  revalidate: number | false;
  tags: string[];
  memoryTtlMs?: number;
  maxEntries?: number;
}

const globalForCache = globalThis as unknown as {
  ublMemoryCaches?: Map<string, MemoryCache>;
};

const getMemoryCacheNamespace = (
  namespace: string,
  maxEntries: number,
): MemoryCache => {
  if (!globalForCache.ublMemoryCaches) {
    globalForCache.ublMemoryCaches = new Map<string, MemoryCache>();
  }

  const existing = globalForCache.ublMemoryCaches.get(namespace);
  if (existing) {
    return existing;
  }

  const created = new MemoryCache({ maxEntries });
  globalForCache.ublMemoryCaches.set(namespace, created);
  return created;
};

const resolveMemoryTtlMs = (options: CachedQueryOptions): number => {
  if (options.memoryTtlMs !== undefined) {
    return options.memoryTtlMs;
  }

  if (env.NODE_ENV === "development") {
    return DEFAULT_DEV_MEMORY_TTL_MS;
  }

  if (options.revalidate === false) {
    return DEFAULT_MEMORY_TTL_MS;
  }

  return Math.min(options.revalidate * 1000, DEFAULT_MEMORY_TTL_MS);
};

const serializeArgs = (args: unknown[]): string => {
  try {
    return JSON.stringify(args);
  } catch {
    return String(args);
  }
};

export const createCachedQuery = <TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  options: CachedQueryOptions,
): ((...args: TArgs) => Promise<TResult>) => {
  const namespace = keyParts.join(":");
  const maxEntries = options.maxEntries ?? DEFAULT_MAX_ENTRIES;
  const ttlMs = resolveMemoryTtlMs(options);
  const usePersistentCache = env.NODE_ENV === "production";

  const persistentFn = usePersistentCache
    ? unstable_cache(fn, keyParts, {
        revalidate: options.revalidate,
        tags: options.tags,
      })
    : fn;

  // L0 (React.cache) -> L1 (bounded in-memory LRU + TTL + singleflight) -> L2 (Next.js Data Cache in prod)
  return cache(async (...args: TArgs): Promise<TResult> => {
    const memoryCache = getMemoryCacheNamespace(namespace, maxEntries);
    const key = `${namespace}::${serializeArgs(args)}`;

    return await memoryCache.getOrLoad(key, {
      ttlMs,
      tags: options.tags,
      loader: () => persistentFn(...args),
    });
  });
};

export const getMemoryCacheValue = <T>(
  keyParts: string[],
  args: unknown[],
  maxEntries = DEFAULT_MAX_ENTRIES,
): { hit: true; value: T } | { hit: false } => {
  const namespace = keyParts.join(":");
  const memoryCache = getMemoryCacheNamespace(namespace, maxEntries);
  return memoryCache.get<T>(`${namespace}::${serializeArgs(args)}`);
};

export const setMemoryCacheValue = <T>(
  keyParts: string[],
  args: unknown[],
  value: T,
  options: { ttlMs?: number; maxEntries?: number; tags: string[] },
): void => {
  const namespace = keyParts.join(":");
  const memoryCache = getMemoryCacheNamespace(
    namespace,
    options.maxEntries ?? DEFAULT_MAX_ENTRIES,
  );
  memoryCache.set(
    `${namespace}::${serializeArgs(args)}`,
    value,
    options.ttlMs ?? DEFAULT_MEMORY_TTL_MS,
    options.tags,
  );
};

export const invalidateCacheTags = (tags: string[]): void => {
  if (globalForCache.ublMemoryCaches) {
    for (const memoryCache of globalForCache.ublMemoryCaches.values()) {
      memoryCache.invalidateTags(tags);
    }
  }

  if (env.NODE_ENV === "production") {
    for (const tag of tags) {
      revalidateTag(tag, "max");
    }
  }
};

export const clearMemoryCache = (): void => {
  if (!globalForCache.ublMemoryCaches) {
    return;
  }

  for (const memoryCache of globalForCache.ublMemoryCaches.values()) {
    memoryCache.clear();
  }
};
