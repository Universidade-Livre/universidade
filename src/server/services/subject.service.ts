import "server-only";

import { toSubjectFromModel } from "@/server/mappers/subject.mapper";
import {
  getAllCatalogSubjectModels,
  getLessonSubjectMappingsByLessonIds,
  getSubjectFirstLessonIdModel,
  getSubjectModelBySlugOrId,
} from "@/server/repositories/subject.repository";
import { createCachedQuery } from "@/server/services/cache";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";
import { cache } from "react";

const SUBJECT_CACHE_REVALIDATE_SECONDS = 2_592_000;
const SUBJECT_MEMORY_TTL_MS = 24 * 60 * 60 * 1000;

export const getSubjectCatalog = createCachedQuery(
  async (): Promise<Subject[]> => {
    const subjects = await getAllCatalogSubjectModels();
    return subjects.map(toSubjectFromModel);
  },
  ["service:subject:catalog"],
  {
    revalidate: SUBJECT_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: SUBJECT_MEMORY_TTL_MS,
    maxEntries: 1,
    tags: ["subject", "course"],
  },
);

export const getSubjectCatalogByIdMap = cache(
  async (): Promise<ReadonlyMap<string, Subject>> => {
    const subjects = await getSubjectCatalog();
    return new Map(subjects.map((subject) => [subject.id, subject]));
  },
);

export const getSubjectById = createCachedQuery(
  async (slugOrId: string): Promise<Subject | null> => {
    const subject = await getSubjectModelBySlugOrId(slugOrId);
    return subject ? toSubjectFromModel(subject) : null;
  },
  ["service:subject:get-by-slug-or-id"],
  {
    revalidate: SUBJECT_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: SUBJECT_MEMORY_TTL_MS,
    maxEntries: 200,
    tags: ["subject"],
  },
);

export const getFirstLessonIdBySubjectSlugOrId = createCachedQuery(
  async (slugOrId: string): Promise<string | null> => {
    const catalog = await getSubjectCatalog();
    const matched = catalog.find(
      (subject) => subject.slug === slugOrId || subject.id === slugOrId,
    );
    if (matched?.firstLessonId) {
      return matched.firstLessonId;
    }

    return await getSubjectFirstLessonIdModel(slugOrId);
  },
  ["service:subject:get-first-lesson-id"],
  {
    revalidate: SUBJECT_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: SUBJECT_MEMORY_TTL_MS,
    maxEntries: 200,
    tags: ["subject", "lesson"],
  },
);

const getCachedSubjectsGroupedByLessonIds = createCachedQuery(
  async (uniqueSortedLessonIds: string[]): Promise<UserSubjectProgressEntry[]> => {
    const [matchedLessons, catalogById] = await Promise.all([
      getLessonSubjectMappingsByLessonIds(uniqueSortedLessonIds),
      getSubjectCatalogByIdMap(),
    ]);

    const completedBySubjectId = new Map<string, string[]>();
    for (const row of matchedLessons) {
      const list = completedBySubjectId.get(row.subjectId);
      if (list) {
        list.push(row.id);
      } else {
        completedBySubjectId.set(row.subjectId, [row.id]);
      }
    }

    const entries: UserSubjectProgressEntry[] = [];
    for (const [subjectId, lessonIds] of completedBySubjectId) {
      const subject = catalogById.get(subjectId);
      if (!subject) {
        continue;
      }

      entries.push({
        subject,
        lessonIds,
        lastLessonId: lessonIds[lessonIds.length - 1] ?? null,
      });
    }

    entries.sort((a, b) => a.subject.name.localeCompare(b.subject.name));
    return entries;
  },
  ["service:subject:get-grouped-by-lesson-ids"],
  {
    revalidate: SUBJECT_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: 5 * 60 * 1000,
    maxEntries: 150,
    tags: ["subject"],
  },
);

export const getSubjectsGroupedByLessonIds = async (
  lessonIds: string[],
): Promise<UserSubjectProgressEntry[]> => {
  if (lessonIds.length === 0) {
    return [];
  }

  const uniqueLessonIds = Array.from(new Set(lessonIds)).sort();
  return await getCachedSubjectsGroupedByLessonIds(uniqueLessonIds);
};
