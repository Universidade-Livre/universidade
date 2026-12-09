import "server-only";

import { toUserLessonProgressFromLessonModels } from "@/server/mappers/user-lesson-progress.mapper";
import { LessonModel } from "@/server/models/lesson.model";
import { getLessonModelsByUserId } from "@/server/repositories/lesson.repository";
import {
  syncUserLessonProgressModels,
  toggleUserLessonProgressModelByUserIdAndLessonId,
} from "@/server/repositories/user-lesson-progress.repository";
import { UserLessonProgress } from "@/types/user-progress/user-lesson-progress.interface";

export async function getUserProgressByUserId(userId: string): Promise<UserLessonProgress> {
  const lessons: Pick<LessonModel, "id">[] = await getLessonModelsByUserId(userId);
  return toUserLessonProgressFromLessonModels(lessons);
}

export async function toggleLessonProgressByUserIdAndLessonId(
  userId: string,
  lessonId: string,
): Promise<boolean> {
  const toggled = await toggleUserLessonProgressModelByUserIdAndLessonId(userId, lessonId);
  return toggled !== null;
}

export async function syncLessonProgressByUserId(
  userId: string,
  lessonIds: string[],
): Promise<number> {
  const uniqueLessonIds = Array.from(new Set(lessonIds));
  return await syncUserLessonProgressModels(userId, uniqueLessonIds);
}
