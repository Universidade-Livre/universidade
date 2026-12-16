import "server-only";

import {
  toSubjectFromModel,
  toUserSubjectProgressEntries,
} from "@/server/mappers/subject.mapper";
import {
  getProgressSubjectsByLessonIds,
  getSubjectFirstLessonIdModel,
  getSubjectModelBySlugOrId,
} from "@/server/repositories/subject.repository";
import { createCachedQuery } from "@/server/services/cache";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";

export const getSubjectById = createCachedQuery(
  async (slugOrId: string): Promise<Subject | null> => {
    const subject = await getSubjectModelBySlugOrId(slugOrId);
    return subject ? toSubjectFromModel(subject) : null;
  },
  ["service:subject:get-by-slug-or-id"],
  {
    revalidate: false,
    tags: ["subject"],
  },
);

export const getFirstLessonIdBySubjectSlugOrId = createCachedQuery(
  async (slugOrId: string): Promise<string | null> => {
    return await getSubjectFirstLessonIdModel(slugOrId);
  },
  ["service:subject:get-first-lesson-id"],
  {
    revalidate: false,
    tags: ["subject", "lesson"],
  },
);

export const getSubjectsGroupedByLessonIds = createCachedQuery(
  async (lessonIds: string[]): Promise<UserSubjectProgressEntry[]> => {
    if (lessonIds.length === 0) {
      return [];
    }

    const uniqueLessonIds = Array.from(new Set(lessonIds)).sort();
    const { subjects, completedBySubjectId } =
      await getProgressSubjectsByLessonIds(uniqueLessonIds);

    return toUserSubjectProgressEntries(subjects, completedBySubjectId);
  },
  ["service:subject:get-grouped-by-lesson-ids"],
  {
    revalidate: 3600,
    tags: ["subject"],
  },
);
