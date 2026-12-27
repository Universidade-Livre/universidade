import { lessonIdSchema } from "@/shared/schemas/params.schema";
import { z } from "zod";

const MAX_LESSON_IDS = 50;

export const getSubjectsGroupedByLessonIdsSchema = z.object({
  lessonIds: z.array(lessonIdSchema).max(MAX_LESSON_IDS),
});

export type GetSubjectsGroupedByLessonIdsInput = z.infer<
  typeof getSubjectsGroupedByLessonIdsSchema
>;
