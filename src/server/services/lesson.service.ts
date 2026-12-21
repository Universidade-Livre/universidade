import "server-only";

import { toLessonFromModel } from "@/server/mappers/lesson.mapper";
import { toSubjectFromModel } from "@/server/mappers/subject.mapper";
import { getLessonStudyBundleByLessonIdModel } from "@/server/repositories/lesson.repository";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { cacheLife, cacheTag } from "next/cache";

export interface LessonStudyContext {
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
}

export async function getLessonStudyContextById(
  lessonId: string,
): Promise<LessonStudyContext | null> {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(
    CACHE_TAGS.subject,
    CACHE_TAGS.lesson,
    CACHE_TAGS.lessonById(lessonId),
  );

  const bundle = await getLessonStudyBundleByLessonIdModel(lessonId);
  if (!bundle || bundle.lessons.length === 0) {
    return null;
  }

  const lessons = bundle.lessons.map(toLessonFromModel);
  const currentLesson = lessons.find((lesson) => lesson.id === lessonId);
  if (!currentLesson) {
    return null;
  }

  return {
    subject: toSubjectFromModel(bundle.subject),
    lessons,
    currentLesson,
  };
}
