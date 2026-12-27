import "server-only";

import { toLessonFromModel } from "@/server/mappers/lesson.mapper";
import { toSubjectFromModel } from "@/server/mappers/subject.mapper";
import {
  getAllCatalogSubjectModels,
  getLessonSubjectMappingsByLessonIds,
  getSubjectDetailBundleBySlugOrIdModel,
} from "@/server/repositories/subject.repository";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";

export interface SubjectDetail {
  subject: Subject;
  lessons: Lesson[];
}

async function fetchSubjectCatalogCached(): Promise<Subject[]> {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.subject, CACHE_TAGS.course);

  const subjects = await getAllCatalogSubjectModels();
  return subjects.map(toSubjectFromModel);
}

export const getSubjectCatalog = cache(fetchSubjectCatalogCached);

async function fetchSubjectDetailBySlugOrIdCached(
  slugOrId: string,
): Promise<SubjectDetail | null> {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(
    CACHE_TAGS.subject,
    CACHE_TAGS.lesson,
    CACHE_TAGS.course,
    CACHE_TAGS.subjectBySlugOrId(slugOrId),
  );

  const bundle = await getSubjectDetailBundleBySlugOrIdModel(slugOrId);
  if (!bundle) {
    return null;
  }

  return {
    subject: toSubjectFromModel(bundle.subject),
    lessons: bundle.lessons.map(toLessonFromModel),
  };
}

export const getSubjectDetailBySlugOrId = cache(
  fetchSubjectDetailBySlugOrIdCached,
);

export const getSubjectCatalogByIdMap = cache(
  async (): Promise<ReadonlyMap<string, Subject>> => {
    const subjects = await getSubjectCatalog();
    return new Map(subjects.map((subject) => [subject.id, subject]));
  },
);

// Avoid combinatorial cache keys for arbitrary guest lessonId subsets:
// hydrate subject metadata from the cached catalog and run one lightweight indexed lookup.
export const getSubjectsGroupedByLessonIds = async (
  lessonIds: string[],
): Promise<UserSubjectProgressEntry[]> => {
  if (lessonIds.length === 0) {
    return [];
  }

  const uniqueLessonIds = Array.from(new Set(lessonIds)).sort();
  const [matchedLessons, catalogById] = await Promise.all([
    getLessonSubjectMappingsByLessonIds(uniqueLessonIds),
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
  for (const [subjectId, groupedLessonIds] of completedBySubjectId) {
    const subject = catalogById.get(subjectId);
    if (!subject) {
      continue;
    }

    entries.push({
      subject,
      lessonIds: groupedLessonIds,
      lastLessonId: groupedLessonIds[groupedLessonIds.length - 1] ?? null,
    });
  }

  entries.sort((a, b) => a.subject.name.localeCompare(b.subject.name));
  return entries;
};
