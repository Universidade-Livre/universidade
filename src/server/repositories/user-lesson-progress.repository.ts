import "server-only";

import { db } from "@/server/db/client";
import { UserLessonProgressModel } from "@/server/models/user-lesson-progress.model";
import { and } from "@prisma/orm-postgres/orm-client";

type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const refreshUserSubjectProgress = async (
  tx: DbTx,
  userId: string,
  subjectId: string,
  preferredLastLessonId?: string,
): Promise<void> => {
  const subjectLessons = await tx.orm.public.Lesson.where({ subjectId })
    .select("id")
    .all();
  const subjectLessonIds = subjectLessons.map((lesson) => lesson.id);

  const completedRows =
    subjectLessonIds.length === 0
      ? []
      : await tx.orm.public.UserLessonProgress.where((progress) =>
          and(
            progress.userId.eq(userId),
            progress.lessonId.in(subjectLessonIds),
          ),
        )
          .orderBy((progress) => progress.completedAt.desc())
          .select("lessonId")
          .all();

  const existingSummary = await tx.orm.public.UserSubjectProgress.where({
    userId,
    subjectId,
  })
    .select("userId")
    .first();

  if (completedRows.length === 0) {
    if (existingSummary) {
      await tx.orm.public.UserSubjectProgress.where({
        userId,
        subjectId,
      }).delete();
    }
    return;
  }

  const lastLessonId =
    preferredLastLessonId ?? completedRows[0]?.lessonId ?? null;

  if (existingSummary) {
    await tx.orm.public.UserSubjectProgress.where({
      userId,
      subjectId,
    }).update({
      completedCount: completedRows.length,
      lastLessonId,
      updatedAt: new Date(),
    });
    return;
  }

  await tx.orm.public.UserSubjectProgress.create({
    userId,
    subjectId,
    completedCount: completedRows.length,
    lastLessonId,
  });
};

export async function toggleUserLessonProgressModelByUserIdAndLessonId(
  userId: string,
  lessonId: string,
): Promise<UserLessonProgressModel | null> {
  return await db.transaction(
    async (tx): Promise<UserLessonProgressModel | null> => {
      const lesson = await tx.orm.public.Lesson.where({ id: lessonId })
        .select("id", "subjectId")
        .first();

      if (!lesson) {
        return null;
      }

      const existing = await tx.orm.public.UserLessonProgress.where({
        userId,
        lessonId,
      })
        .select("userId", "lessonId")
        .first();

      let result: UserLessonProgressModel | null;
      if (existing) {
        result = await tx.orm.public.UserLessonProgress.where({
          userId,
          lessonId,
        })
          .select("userId", "lessonId")
          .delete();
        await refreshUserSubjectProgress(tx, userId, lesson.subjectId);
      } else {
        result = await tx.orm.public.UserLessonProgress.select(
          "userId",
          "lessonId",
        ).create({ userId, lessonId });
        await refreshUserSubjectProgress(
          tx,
          userId,
          lesson.subjectId,
          lessonId,
        );
      }

      return result;
    },
  );
}

export async function syncUserLessonProgressModels(
  userId: string,
  lessonIds: string[],
): Promise<number> {
  if (lessonIds.length === 0) {
    return 0;
  }

  return await db.transaction(async (tx): Promise<number> => {
    const validLessons = await tx.orm.public.Lesson.where((lesson) =>
      lesson.id.in(lessonIds),
    )
      .select("id", "subjectId")
      .all();

    if (validLessons.length === 0) {
      return 0;
    }

    const validIds = validLessons.map((lesson) => lesson.id);
    const existingProgress = await tx.orm.public.UserLessonProgress.where(
      (progress) =>
        and(progress.userId.eq(userId), progress.lessonId.in(validIds)),
    )
      .select("lessonId")
      .all();

    const existingIds = new Set(existingProgress.map((item) => item.lessonId));
    const missingRows = validIds
      .filter((id) => !existingIds.has(id))
      .map((lessonId) => ({ userId, lessonId }));

    if (missingRows.length === 0) {
      return 0;
    }

    const plan = tx.sql.public.user_lesson_progress.insert(missingRows).build();
    const { affectedRows } = await tx.execute(plan);

    const affectedSubjectIds = new Set(
      validLessons
        .filter((lesson) => !existingIds.has(lesson.id))
        .map((lesson) => lesson.subjectId),
    );
    for (const subjectId of affectedSubjectIds) {
      await refreshUserSubjectProgress(tx, userId, subjectId);
    }

    return affectedRows;
  });
}
