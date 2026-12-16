import "server-only";

import { toUserSubjectProgressEntries } from "@/server/mappers/subject.mapper";
import { toUserLessonProgressFromLessonModels } from "@/server/mappers/user-lesson-progress.mapper";
import { LessonModel } from "@/server/models/lesson.model";
import { getLessonModelsByUserId } from "@/server/repositories/lesson.repository";
import { getProgressSubjectsByUserId } from "@/server/repositories/subject.repository";
import {
  syncUserLessonProgressModels,
  toggleUserLessonProgressModelByUserIdAndLessonId,
} from "@/server/repositories/user-lesson-progress.repository";
import { UserLessonProgress } from "@/shared/types/user-progress/user-lesson-progress.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";

export async function getUserProgressByUserId(
  userId: string,
): Promise<UserLessonProgress> {
  const lessons: Pick<LessonModel, "id">[] =
    await getLessonModelsByUserId(userId);
  return toUserLessonProgressFromLessonModels(lessons);
}

export async function getSubjectsGroupedByUserId(
  userId: string,
): Promise<UserSubjectProgressEntry[]> {
  const { subjects, completedBySubjectId, lastLessonIdBySubjectId } =
    await getProgressSubjectsByUserId(userId);

  if (subjects.length === 0) {
    return [];
  }

  return toUserSubjectProgressEntries(
    subjects,
    completedBySubjectId,
    lastLessonIdBySubjectId,
  );
}

export async function toggleLessonProgressByUserIdAndLessonId(
  userId: string,
  lessonId: string,
): Promise<boolean> {
  const toggled = await toggleUserLessonProgressModelByUserIdAndLessonId(
    userId,
    lessonId,
  );
  return toggled !== null;
}

export async function syncLessonProgressByUserId(
  userId: string,
  lessonIds: string[],
): Promise<number> {
  const uniqueLessonIds = Array.from(new Set(lessonIds));
  return await syncUserLessonProgressModels(userId, uniqueLessonIds);
}
