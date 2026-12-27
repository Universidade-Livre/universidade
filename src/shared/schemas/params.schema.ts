import { z } from "zod";

/**
 * Mirrors the PostgreSQL `@@check` slug constraint on `course` and `subject`:
 * lowercase kebab-case ASCII segments (also matches lowercase cuid2 IDs).
 */
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Accepts both canonical slugs and record IDs (cuid2 / alphanumeric identifiers)
 * while rejecting whitespace, path traversal, or control characters before hitting the DB.
 */
export const SLUG_OR_ID_REGEX = /^[a-zA-Z0-9]+(?:[-_][a-zA-Z0-9]+)*$/;

export const courseParamsSchema = z.object({
  courseSlug: z.string().min(1).max(100).regex(SLUG_REGEX),
});

export type CourseParams = z.infer<typeof courseParamsSchema>;
export type CourseParamsInput = z.input<typeof courseParamsSchema>;

export const subjectParamsSchema = z.object({
  subjectSlug: z.string().min(1).max(128).regex(SLUG_OR_ID_REGEX),
});

export type SubjectParams = z.infer<typeof subjectParamsSchema>;
export type SubjectParamsInput = z.input<typeof subjectParamsSchema>;

export const lessonIdSchema = z.string().min(1).max(64).regex(SLUG_OR_ID_REGEX);

export const lessonParamsSchema = z.object({
  lessonId: lessonIdSchema,
});

export type LessonParams = z.infer<typeof lessonParamsSchema>;
export type LessonParamsInput = z.input<typeof lessonParamsSchema>;
