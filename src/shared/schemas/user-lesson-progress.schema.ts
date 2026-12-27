import { lessonIdSchema } from "@/shared/schemas/params.schema";
import { z } from "zod";

const MAX_SYNC_LESSONS = 500;

export const userLessonProgressSchema = z.object({
  lessons: z.array(lessonIdSchema),
});

export type UserLessonProgress = z.infer<typeof userLessonProgressSchema>;

export const toggleLessonProgressSchema = z.object({
  lessonId: lessonIdSchema,
});

export type ToggleLessonProgressInput = z.infer<
  typeof toggleLessonProgressSchema
>;

export const toggleLessonProgressOutputSchema = z.object({
  lessonId: lessonIdSchema,
  subjectId: z.string().min(1).max(64),
  completed: z.boolean(),
  completedCount: z.number().int().nonnegative(),
  lastLessonId: lessonIdSchema.nullable(),
});

export const syncLessonsSchema = z.object({
  lessonIds: z.array(lessonIdSchema).max(MAX_SYNC_LESSONS),
});

export type SyncLessonsInput = z.infer<typeof syncLessonsSchema>;

export const syncLessonsOutputSchema = z.object({
  syncedCount: z.number().int().nonnegative(),
});
