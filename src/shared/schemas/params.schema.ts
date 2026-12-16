import { z } from "zod";

export const courseParamsSchema = z.object({
  courseSlug: z.string().min(1).max(100),
});

export type CourseParams = z.infer<typeof courseParamsSchema>;
export type CourseParamsInput = z.input<typeof courseParamsSchema>;

export const subjectParamsSchema = z.object({
  subjectSlug: z.string().min(1).max(128),
});

export type SubjectParams = z.infer<typeof subjectParamsSchema>;
export type SubjectParamsInput = z.input<typeof subjectParamsSchema>;

export const lessonParamsSchema = z.object({
  lessonId: z.string().min(1).max(64),
});

export type LessonParams = z.infer<typeof lessonParamsSchema>;
export type LessonParamsInput = z.input<typeof lessonParamsSchema>;
