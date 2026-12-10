import "server-only";

import { db } from "@/server/db/client";
import { SubjectModel } from "@/server/models/subject.model";

const mapSubjectRow = (
  subject: Awaited<ReturnType<typeof querySubjectsByLessonIds>>[number],
): SubjectModel => {
  if (!subject.semester?.course) {
    throw new Error(`Subject ${subject.id} is missing semester/course relation.`);
  }

  return {
    ...subject,
    semester: {
      id: subject.semester.id,
      number: subject.semester.number,
      course: subject.semester.course,
    },
    dependents: subject.dependents.flatMap((dep) =>
      dep.prerequisite ? [{ prerequisite: dep.prerequisite }] : [],
    ),
  };
};

const querySubjectsByLessonIds = (lessonIds: string[]) =>
  db.orm.public.Subject
    .where((subject) => subject.lessons.some((lesson) => lesson.id.in(lessonIds)))
    .orderBy((subject) => subject.number.asc())
    .include("lessons", (lesson) =>
      lesson.select("id", "durationSeconds").orderBy((l) => l.number.asc()),
    )
    .include("books")
    .include("dependents", (dep) =>
      dep.include("prerequisite", (prereq) => prereq.select("id", "name", "number")),
    )
    .include("semester", (semester) =>
      semester
        .select("id", "number")
        .include("course", (course) => course.select("slug", "name", "alternativeName")),
    )
    .all();

export async function getSubjectModelsByLessonIds(lessonIds: string[]): Promise<SubjectModel[]> {
  if (lessonIds.length === 0) {
    return [];
  }

  const subjects = await querySubjectsByLessonIds(lessonIds);
  return subjects.map(mapSubjectRow);
}

export async function getSubjectModelsByUserId(userId: string): Promise<SubjectModel[]> {
  const subjects = await db.orm.public.Subject
    .where((subject) =>
      subject.lessons.some((lesson) =>
        lesson.progresses.some((progress) => progress.userId.eq(userId)),
      ),
    )
    .orderBy((subject) => subject.number.asc())
    .include("lessons", (lesson) =>
      lesson.select("id", "durationSeconds").orderBy((l) => l.number.asc()),
    )
    .include("books")
    .include("dependents", (dep) =>
      dep.include("prerequisite", (prereq) => prereq.select("id", "name", "number")),
    )
    .include("semester", (semester) =>
      semester
        .select("id", "number")
        .include("course", (course) => course.select("slug", "name", "alternativeName")),
    )
    .all();

  return subjects.map(mapSubjectRow);
}
