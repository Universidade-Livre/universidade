import "server-only";

import { toLessonFromModel } from "@/server/mappers/lesson.mapper";
import { toSubjectFromModel } from "@/server/mappers/subject.mapper";
import { LessonModel } from "@/server/models/lesson.model";
import {
  getLessonModelsBySubjectId,
  getLessonStudyBundleByLessonIdModel,
} from "@/server/repositories/lesson.repository";
import {
  createCachedQuery,
  getMemoryCacheValue,
  setMemoryCacheValue,
} from "@/server/services/cache";
import { getSubjectById } from "@/server/services/subject.service";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { cache } from "react";

const LESSON_CACHE_REVALIDATE_SECONDS = 3600;
const LESSON_MEMORY_TTL_MS = 5 * 60 * 1000;
const LESSON_INDEX_KEY_PARTS = ["service:lesson:subject-id-index"];
const LESSON_STUDY_BUNDLE_KEY_PARTS = ["service:lesson:study-bundle-by-subject"];
const LESSON_INDEX_MAX_ENTRIES = 3000;
const STUDY_BUNDLE_MAX_ENTRIES = 200;

interface SubjectStudyBundle {
  subject: Subject;
  lessons: Lesson[];
}

export const getLessonsBySubjectId = createCachedQuery(
  async (subjectId: string): Promise<Lesson[]> => {
    const lessons: LessonModel[] = await getLessonModelsBySubjectId(subjectId);
    return lessons.map(toLessonFromModel);
  },
  ["service:lesson:get-by-subject-id"],
  {
    revalidate: LESSON_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: LESSON_MEMORY_TTL_MS,
    maxEntries: STUDY_BUNDLE_MAX_ENTRIES,
    tags: ["lesson"],
  },
);

const getStudyBundleBySubjectId = createCachedQuery(
  async (subjectId: string): Promise<SubjectStudyBundle | null> => {
    const [subject, lessons] = await Promise.all([
      getSubjectById(subjectId),
      getLessonsBySubjectId(subjectId),
    ]);

    if (!subject || lessons.length === 0) {
      return null;
    }

    return { subject, lessons };
  },
  LESSON_STUDY_BUNDLE_KEY_PARTS,
  {
    revalidate: LESSON_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: LESSON_MEMORY_TTL_MS,
    maxEntries: STUDY_BUNDLE_MAX_ENTRIES,
    tags: ["subject", "lesson"],
  },
);

const loadStudyBundleByLessonId = createCachedQuery(
  async (lessonId: string): Promise<SubjectStudyBundle | null> => {
    const bundleModel = await getLessonStudyBundleByLessonIdModel(lessonId);
    if (!bundleModel || bundleModel.lessons.length === 0) {
      return null;
    }

    const bundle: SubjectStudyBundle = {
      subject: toSubjectFromModel(bundleModel.subject),
      lessons: bundleModel.lessons.map(toLessonFromModel),
    };

    // Warm the per-subject bundle and map every sibling lessonId -> subjectId
    // so navigating between lessons of the same subject takes 0 DB operations.
    setMemoryCacheValue(
      LESSON_STUDY_BUNDLE_KEY_PARTS,
      [bundle.subject.id],
      bundle,
      {
        ttlMs: LESSON_MEMORY_TTL_MS,
        maxEntries: STUDY_BUNDLE_MAX_ENTRIES,
        tags: ["subject", "lesson"],
      },
    );

    for (const lesson of bundle.lessons) {
      setMemoryCacheValue(LESSON_INDEX_KEY_PARTS, [lesson.id], bundle.subject.id, {
        ttlMs: LESSON_MEMORY_TTL_MS,
        maxEntries: LESSON_INDEX_MAX_ENTRIES,
        tags: ["lesson"],
      });
    }

    return bundle;
  },
  ["service:lesson:study-bundle-by-lesson-id"],
  {
    revalidate: LESSON_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: LESSON_MEMORY_TTL_MS,
    maxEntries: 500,
    tags: ["subject", "lesson"],
  },
);

export interface LessonStudyContext {
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
}

export const getLessonStudyContextById = cache(
  async (lessonId: string): Promise<LessonStudyContext | null> => {
    const indexedSubject = getMemoryCacheValue<string>(
      LESSON_INDEX_KEY_PARTS,
      [lessonId],
      LESSON_INDEX_MAX_ENTRIES,
    );

    const bundle = indexedSubject.hit
      ? await getStudyBundleBySubjectId(indexedSubject.value)
      : await loadStudyBundleByLessonId(lessonId);

    if (!bundle) {
      return null;
    }

    const currentLesson = bundle.lessons.find((lesson) => lesson.id === lessonId);
    if (!currentLesson) {
      return null;
    }

    return {
      subject: bundle.subject,
      lessons: bundle.lessons,
      currentLesson,
    };
  },
);
