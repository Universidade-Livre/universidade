import { z } from "zod";

const MAX_SYNC_LESSONS = 500;

export const userLessonProgressSchema = z.object({
  lessons: z.array(z.string()),
});

export type UserLessonProgress = z.infer<typeof userLessonProgressSchema>;

export const toggleLessonProgressSchema = z.object({
  lessonId: z.string().min(1).max(64),
});

export type ToggleLessonProgressInput = z.infer<
  typeof toggleLessonProgressSchema
>;

export const syncLessonsSchema = z.object({
  lessonIds: z.array(z.string().min(1).max(64)).max(MAX_SYNC_LESSONS),
});

export type SyncLessonsInput = z.infer<typeof syncLessonsSchema>;
