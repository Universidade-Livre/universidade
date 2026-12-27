import "server-only";

import {
  getSubjectsGroupedByUserId,
  getUserProgressByUserId,
  getUserProgressSnapshotByUserId,
  syncLessonProgressByUserId,
  toggleLessonProgressByUserIdAndLessonId as toggleUserLessonProgressByUserIdAndLessonId,
} from "@/server/services/user-progress.service";
import { createTRPCRouter, protectedProcedure } from "@/server/trpc/trpc";
import {
  SyncLessonsInput,
  syncLessonsOutputSchema,
  syncLessonsSchema,
  ToggleLessonProgressInput,
  toggleLessonProgressOutputSchema,
  toggleLessonProgressSchema,
} from "@/shared/schemas/user-lesson-progress.schema";
import { TRPCError } from "@trpc/server";

export const userLessonProgressRouter = createTRPCRouter({
  getSnapshot: protectedProcedure.query(async ({ ctx }) => {
    return getUserProgressSnapshotByUserId(ctx.session.user.id);
  }),
  get: protectedProcedure.query(async ({ ctx }) => {
    return getUserProgressByUserId(ctx.session.user.id);
  }),
  getGroupedSubjects: protectedProcedure.query(async ({ ctx }) => {
    return getSubjectsGroupedByUserId(ctx.session.user.id);
  }),
  toggleLessonProgress: protectedProcedure
    .input(toggleLessonProgressSchema)
    .output(toggleLessonProgressOutputSchema)
    .mutation(
      async ({
        ctx,
        input,
      }: {
        ctx: { session: { user: { id: string } } };
        input: ToggleLessonProgressInput;
      }) => {
        const result = await toggleUserLessonProgressByUserIdAndLessonId(
          ctx.session.user.id,
          input.lessonId,
        );

        if (!result) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Aula não encontrada.",
          });
        }

        return {
          lessonId: result.lessonId,
          subjectId: result.subjectId,
          completed: result.completed,
          completedCount: result.completedCount,
          lastLessonId: result.lastLessonId,
        };
      },
    ),
  syncLessons: protectedProcedure
    .input(syncLessonsSchema)
    .output(syncLessonsOutputSchema)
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
      },
    ),
});
