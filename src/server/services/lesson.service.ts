import "server-only";

import { toLessonFromModel } from "@/server/mappers/lesson.mapper";
import { LessonModel } from "@/server/models/lesson.model";
import {
  getLessonModelsBySubjectId,
  getLessonSubjectIdById,
} from "@/server/repositories/lesson.repository";
import { createCachedQuery } from "@/server/services/cache";
import { getSubjectById } from "@/server/services/subject.service";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { cache } from "react";

const LESSON_CACHE_REVALIDATE_SECONDS = 3600;
const LESSON_MEMORY_TTL_MS = 5 * 60 * 1000;

const getSubjectIdByLessonId = createCachedQuery(
  async (lessonId: string): Promise<string | null> => {
    return await getLessonSubjectIdById(lessonId);
  },
  ["service:lesson:get-subject-id-by-id"],
  {
    revalidate: LESSON_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: LESSON_MEMORY_TTL_MS,
    maxEntries: 500,
    tags: ["lesson"],
  },
);

export const getLessonsBySubjectId = createCachedQuery(
  async (subjectId: string): Promise<Lesson[]> => {
    const lessons: LessonModel[] = await getLessonModelsBySubjectId(subjectId);
    return lessons.map(toLessonFromModel);
  },
  ["service:lesson:get-by-subject-id"],
  {
    revalidate: LESSON_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: LESSON_MEMORY_TTL_MS,
    maxEntries: 200,
    tags: ["lesson"],
  },
);

export interface LessonStudyContext {
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
}

export const getLessonStudyContextById = cache(
  async (lessonId: string): Promise<LessonStudyContext | null> => {
    const subjectId = await getSubjectIdByLessonId(lessonId);
    if (!subjectId) {
      return null;
    }

    const [subject, lessons] = await Promise.all([
      getSubjectById(subjectId),
      getLessonsBySubjectId(subjectId),
    ]);

    if (!subject || lessons.length === 0) {
      return null;
    }

    const currentLesson = lessons.find((lesson) => lesson.id === lessonId);
    if (!currentLesson) {
      return null;
    }

    return { subject, lessons, currentLesson };
  },
);
