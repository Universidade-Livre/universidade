import "server-only";

import {
  getUserProgressSnapshotModel,
  syncUserLessonProgressModels,
  ToggleUserLessonProgressResult,
  toggleUserLessonProgressModelByUserIdAndLessonId,
} from "@/server/repositories/user-lesson-progress.repository";
import { getSubjectCatalogByIdMap } from "@/server/services/subject.service";
import { UserLessonProgress } from "@/shared/types/user-progress/user-lesson-progress.interface";
import { UserProgressSnapshot } from "@/shared/types/user-progress/user-progress-snapshot.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";

export async function getUserProgressSnapshotByUserId(
  userId: string,
): Promise<UserProgressSnapshot> {
  const [rows, catalogById] = await Promise.all([
    getUserProgressSnapshotModel(userId),
    getSubjectCatalogByIdMap(),
  ]);

  const lessons: string[] = [];
  const subjectEntries: UserSubjectProgressEntry[] = [];

  for (const row of rows) {
    lessons.push(...row.lessonIds);

    const subject = catalogById.get(row.subjectId);
    if (!subject) {
      continue;
    }

    subjectEntries.push({
      subject,
      lessonIds: row.lessonIds,
      lastLessonId:
        row.lastLessonId ?? row.lessonIds[row.lessonIds.length - 1] ?? null,
    });
  }

  return {
    lessons,
    subjectEntries,
  };
}

export async function getUserProgressByUserId(
  userId: string,
): Promise<UserLessonProgress> {
  const snapshot = await getUserProgressSnapshotByUserId(userId);
  return { lessons: snapshot.lessons };
}

export async function getSubjectsGroupedByUserId(
  userId: string,
): Promise<UserSubjectProgressEntry[]> {
  const snapshot = await getUserProgressSnapshotByUserId(userId);
  return snapshot.subjectEntries;
}

export async function toggleLessonProgressByUserIdAndLessonId(
  userId: string,
  lessonId: string,
): Promise<ToggleUserLessonProgressResult | null> {
  return await toggleUserLessonProgressModelByUserIdAndLessonId(
    userId,
    lessonId,
  );
}

export async function syncLessonProgressByUserId(
  userId: string,
  lessonIds: string[],
): Promise<number> {
  const uniqueLessonIds = Array.from(new Set(lessonIds));
  return await syncUserLessonProgressModels(userId, uniqueLessonIds);
}
