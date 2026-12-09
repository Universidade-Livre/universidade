import "server-only";

import {
  getSubjectsGroupedByUserId,
  getUserProgressByUserId,
  syncLessonProgressByUserId,
  toggleLessonProgressByUserIdAndLessonId as toggleUserLessonProgressByUserIdAndLessonId,
} from "@/server/services/user-progress.service";
import { createTRPCRouter, protectedProcedure } from "@/server/trpc/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

const MAX_SYNC_LESSONS = 500;

export const userLessonProgressRouter = createTRPCRouter({
  get: protectedProcedure.query(async ({ ctx }) => {
    return getUserProgressByUserId(ctx.session.user.id);
  }),
  getGroupedSubjects: protectedProcedure.query(async ({ ctx }) => {
    return getSubjectsGroupedByUserId(ctx.session.user.id);
  }),
  toggleLessonProgress: protectedProcedure
    .input(
      z.object({
        lessonId: z.string().min(1).max(64),
      }),
    )
    .mutation(async ({ ctx, input }) => {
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
    }),
  syncLessons: protectedProcedure
    .input(
      z.object({
        lessonIds: z.array(z.string().min(1).max(64)).max(MAX_SYNC_LESSONS),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const syncedCount = await syncLessonProgressByUserId(
        ctx.session.user.id,
        input.lessonIds,
      );

      return { syncedCount };
    }),
});
