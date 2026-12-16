import { z } from "zod";

const positiveIntParamSchema = z.coerce.number().int().positive();

export const courseParamsSchema = z.object({
  courseSlug: z.string().min(1),
});

export type CourseParams = z.infer<typeof courseParamsSchema>;
export type CourseParamsInput = z.input<typeof courseParamsSchema>;

export const semesterParamsSchema = courseParamsSchema.extend({
  semesterNumber: positiveIntParamSchema,
});

export type SemesterParams = z.infer<typeof semesterParamsSchema>;
export type SemesterParamsInput = z.input<typeof semesterParamsSchema>;

export const subjectParamsSchema = semesterParamsSchema.extend({
  subjectNumber: positiveIntParamSchema,
});

export type SubjectParams = z.infer<typeof subjectParamsSchema>;
export type SubjectParamsInput = z.input<typeof subjectParamsSchema>;

export const lessonParamsSchema = subjectParamsSchema.extend({
  lessonNumber: positiveIntParamSchema,
});

export type LessonParams = z.infer<typeof lessonParamsSchema>;
export type LessonParamsInput = z.input<typeof lessonParamsSchema>;
