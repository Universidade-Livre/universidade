import "server-only";

import {
  getSubjectsGroupedByUserId,
  getUserProgressByUserId,
  syncLessonProgressByUserId,
  toggleLessonProgressByUserIdAndLessonId as toggleUserLessonProgressByUserIdAndLessonId,
} from "@/server/services/user-progress.service";
import { createTRPCRouter, protectedProcedure } from "@/server/trpc/trpc";
import {
  SyncLessonsInput,
  syncLessonsSchema,
  ToggleLessonProgressInput,
  toggleLessonProgressSchema,
} from "@/shared/schemas/user-lesson-progress.schema";
import { TRPCError } from "@trpc/server";

export const userLessonProgressRouter = createTRPCRouter({
  get: protectedProcedure.query(async ({ ctx }) => {
    return getUserProgressByUserId(ctx.session.user.id);
  }),
  getGroupedSubjects: protectedProcedure.query(async ({ ctx }) => {
    return getSubjectsGroupedByUserId(ctx.session.user.id);
  }),
  toggleLessonProgress: protectedProcedure
    .input(toggleLessonProgressSchema)
    .mutation(
      async ({
        ctx,
        input,
      }: {
        ctx: { session: { user: { id: string } } };
        input: ToggleLessonProgressInput;
      }) => {
        const updated = await toggleUserLessonProgressByUserIdAndLessonId(
          ctx.session.user.id,
          input.lessonId,
        );

        if (!updated) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Aula não encontrada.",
          });
        }
      },
    ),
  syncLessons: protectedProcedure
    .input(syncLessonsSchema)
    .mutation(
      async ({
        ctx,
        input,
      }: {
        ctx: { session: { user: { id: string } } };
        input: SyncLessonsInput;
      }) => {
      const syncedCount = await syncLessonProgressByUserId(
        ctx.session.user.id,
        input.lessonIds,
      );

      return { syncedCount };
    }),
});
