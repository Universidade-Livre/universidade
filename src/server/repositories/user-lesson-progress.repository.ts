import "server-only";

import { prisma } from "@/lib/prisma";
import { UserLessonProgressModel } from "@/server/models/user-lesson-progress.model";

export async function toggleUserLessonProgressModelByUserIdAndLessonId(
  userId: string,
  lessonId: string,
): Promise<UserLessonProgressModel | null> {
  return await prisma.$transaction(async (tx): Promise<UserLessonProgressModel | null> => {
    const existing = await tx.userLessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: { userId: true, lessonId: true },
    });

    if (existing) {
      return await tx.userLessonProgress.delete({
        where: { userId_lessonId: { userId, lessonId } },
        select: { userId: true, lessonId: true },
      });
    }

    const lessonExists = await tx.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });

    if (!lessonExists) {
      return null;
    }

    return await tx.userLessonProgress.create({
      data: { userId, lessonId },
      select: { userId: true, lessonId: true },
    });
  });
}

export async function syncUserLessonProgressModels(
  userId: string,
  lessonIds: string[],
): Promise<number> {
  if (lessonIds.length === 0) {
    return 0;
  }

  const validLessons = await prisma.lesson.findMany({
    where: { id: { in: lessonIds } },
    select: { id: true },
  });

  if (validLessons.length === 0) {
    return 0;
  }

  const result = await prisma.userLessonProgress.createMany({
    data: validLessons.map((lesson) => ({
      userId,
      lessonId: lesson.id,
    })),
    skipDuplicates: true,
  });

  return result.count;
}
