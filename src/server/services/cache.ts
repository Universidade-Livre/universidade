import "server-only";

/**
 * Centralized Next.js 16 cache profiles, tags, and HTTP Cache-Control directives.
 * Keep `"use cache"`, `cacheLife(...)`, and `cacheTag(...)` explicit at each call site.
 */
export const CACHE_PROFILES = {
  /** Matches `cacheLife.catalog` in `next.config.ts` (1h stale, 24h revalidate, 7d expire). */
  catalog: "catalog",
} as const;

export const CACHE_TAGS = {
  course: "course",
  courseBySlug: (slug: string) => `course:${slug}` as const,
  subject: "subject",
  subjectBySlugOrId: (slugOrId: string) => `subject:${slugOrId}` as const,
  lesson: "lesson",
  lessonById: (lessonId: string) => `lesson:${lessonId}` as const,
} as const;

export const CACHE_CONTROL = {
  /** For health checks and rate-limit 429 responses. */
  noStore: "no-store",
  /** For authenticated or user-specific endpoints (e.g. tRPC). */
  privateNoStore: "private, no-store",
} as const;
