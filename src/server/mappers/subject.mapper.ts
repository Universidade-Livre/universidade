import "server-only";

import { toSubjectBookFromModel } from "@/server/mappers/subject-book.mapper";
import { SubjectModel } from "@/server/models/subject.model";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";

export function toSubjectFromModel(subject: SubjectModel): Subject {
  const prerequisiteById = new Map<
    string,
    Pick<Subject, "id" | "slug" | "name" | "number">
  >();
  subject.prerequisites.forEach((prerequisite) => {
    if (!prerequisite?.id || prerequisite.id === subject.id) {
      return;
    }

    prerequisiteById.set(prerequisite.id, {
      id: prerequisite.id,
      slug: prerequisite.slug,
      name: prerequisite.name,
      number: prerequisite.number,
    });
  });

  return {
    id: subject.id,
    slug: subject.slug,
    name: subject.name,
    description: subject.description,
    category: subject.category,
    number: subject.number,
    lessons: subject.lessonsCount,
    lessonsDurationSeconds: subject.lessonsDurationSeconds,
    firstLessonId: subject.firstLessonId,
    books: subject.books.map(toSubjectBookFromModel),
    prerequisites: Array.from(prerequisiteById.values()),
    tracks: subject.tracks.map((track) => ({
      number: track.number,
      course: track.semester.course,
      semester: {
        id: track.semester.id,
        number: track.semester.number,
      },
    })),
  };
}

export function toUserSubjectProgressEntries(
  subjects: SubjectModel[],
  completedLessonIdsBySubjectId: ReadonlyMap<string, string[]>,
  lastLessonIdBySubjectId?: ReadonlyMap<string, string | null>,
): UserSubjectProgressEntry[] {
  return subjects.map((subject) => {
    const lessonIds = completedLessonIdsBySubjectId.get(subject.id) ?? [];
    const lastLessonId =
      lastLessonIdBySubjectId?.get(subject.id) ??
      lessonIds[lessonIds.length - 1] ??
      null;

    return {
      lessonIds,
      subject: toSubjectFromModel(subject),
      lastLessonId,
    };
  });
}
