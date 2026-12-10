import "server-only";

import { db } from "@/server/db/client";
import { UserLessonProgressModel } from "@/server/models/user-lesson-progress.model";
import { and } from "@prisma/orm-postgres/orm-client";

export async function toggleUserLessonProgressModelByUserIdAndLessonId(
  userId: string,
  lessonId: string,
): Promise<UserLessonProgressModel | null> {
  return await db.transaction(async (tx): Promise<UserLessonProgressModel | null> => {
    const existing = await tx.orm.public.UserLessonProgress
      .where({ userId, lessonId })
      .select("userId", "lessonId")
      .first();

    if (existing) {
      return await tx.orm.public.UserLessonProgress
        .where({ userId, lessonId })
        .select("userId", "lessonId")
        .delete();
    }

    const lessonExists = await tx.orm.public.Lesson
      .where({ id: lessonId })
      .select("id")
      .first();

    if (!lessonExists) {
      return null;
    }

    return await tx.orm.public.UserLessonProgress
      .select("userId", "lessonId")
      .create({ userId, lessonId });
  });
}

export async function syncUserLessonProgressModels(
  userId: string,
  lessonIds: string[],
): Promise<number> {
  if (lessonIds.length === 0) {
    return 0;
  }

  return await db.transaction(async (tx): Promise<number> => {
    const validLessons = await tx.orm.public.Lesson
      .where((lesson) => lesson.id.in(lessonIds))
      .select("id")
      .all();

    if (validLessons.length === 0) {
      return 0;
    }

    const validIds = validLessons.map((lesson) => lesson.id);
    const existingProgress = await tx.orm.public.UserLessonProgress
      .where((progress) => and(progress.userId.eq(userId), progress.lessonId.in(validIds)))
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
    return affectedRows;
  });
}
