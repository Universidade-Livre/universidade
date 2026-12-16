import "server-only";

import { getSubjectsGroupedByLessonIds } from "@/server/services/subject.service";
import { createTRPCRouter, publicProcedure } from "@/server/trpc/trpc";
import {
  GetSubjectsGroupedByLessonIdsInput,
  getSubjectsGroupedByLessonIdsSchema,
} from "@/shared/schemas/subject.schema";

export const subjectRouter = createTRPCRouter({
  getGroupedByLessonIds: publicProcedure
    .input(getSubjectsGroupedByLessonIdsSchema)
    .query(async ({ input }: { input: GetSubjectsGroupedByLessonIdsInput }) => {
      return getSubjectsGroupedByLessonIds(
        Array.from(new Set(input.lessonIds)).sort(),
      );
    }),
});
