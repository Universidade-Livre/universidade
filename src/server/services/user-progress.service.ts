import "server-only";

import { toSubjectFromModel } from "@/server/mappers/subject.mapper";
import { toUserLessonProgressFromLessonModels } from "@/server/mappers/user-lesson-progress.mapper";
import { LessonModel } from "@/server/models/lesson.model";
import { getLessonModelsByUserId } from "@/server/repositories/lesson.repository";
import { getSubjectModelsByUserId } from "@/server/repositories/subject.repository";
import {
  syncUserLessonProgressModels,
  toggleUserLessonProgressModelByUserIdAndLessonId,
} from "@/server/repositories/user-lesson-progress.repository";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserLessonProgress } from "@/shared/types/user-progress/user-lesson-progress.interface";

export async function getUserProgressByUserId(userId: string): Promise<UserLessonProgress> {
  const lessons: Pick<LessonModel, "id">[] = await getLessonModelsByUserId(userId);
  return toUserLessonProgressFromLessonModels(lessons);
}

export async function getSubjectsGroupedByUserId(
  userId: string,
): Promise<Array<[lessonIds: string[], subject: Subject]>> {
  const [completedLessons, subjects] = await Promise.all([
    getLessonModelsByUserId(userId),
    getSubjectModelsByUserId(userId),
  ]);

  if (completedLessons.length === 0 || subjects.length === 0) {
    return [];
  }

  const completedLessonIds = new Set(completedLessons.map((lesson) => lesson.id));

  return subjects.map((subject) => [
    subject.lessons
      .filter((lesson) => completedLessonIds.has(lesson.id))
      .map((lesson) => lesson.id),
    toSubjectFromModel(subject),
  ]);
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
