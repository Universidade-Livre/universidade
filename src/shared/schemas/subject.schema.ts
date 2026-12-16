import { z } from "zod";

const MAX_LESSON_IDS = 50;

export const getSubjectsGroupedByLessonIdsSchema = z.object({
  lessonIds: z.array(z.string().min(1).max(64)).max(MAX_LESSON_IDS),
});

export type GetSubjectsGroupedByLessonIdsInput = z.infer<
  typeof getSubjectsGroupedByLessonIdsSchema
>;
