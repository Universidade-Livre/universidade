import "server-only";

import { db } from "@/server/db/client";
import { SubjectModel } from "@/server/models/subject.model";

export type RawSubjectRow = {
  id: string;
  name: string;
  number: number;
  lessons: Array<{ id: string; durationSeconds: number | null }>;
  books: Array<{ id: string; name: string; url: string }>;
  dependents: Array<{
    prerequisite: { id: string; name: string; number: number } | null;
  }>;
  semester: {
    id: string;
    number: number;
    course: {
      slug: string;
      name: string;
      alternativeName: string | null;
    } | null;
  } | null;
};

export const normalizeSubjectRow = (subject: RawSubjectRow): SubjectModel => {
  if (!subject.semester?.course) {
    throw new Error(`Subject ${subject.id} is missing semester/course relation.`);
  }

  return {
    id: subject.id,
    name: subject.name,
    number: subject.number,
    lessons: subject.lessons,
    books: subject.books,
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

const subjectWithRelations = () =>
  db.orm.public.Subject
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
    );

export async function getSubjectModelsByLessonIds(lessonIds: string[]): Promise<SubjectModel[]> {
  if (lessonIds.length === 0) {
    return [];
  }

  const subjects = await subjectWithRelations()
    .where((subject) => subject.lessons.some((lesson) => lesson.id.in(lessonIds)))
    .all();

  return subjects.map(normalizeSubjectRow);
}

export async function getSubjectModelsByUserId(userId: string): Promise<SubjectModel[]> {
  const subjects = await subjectWithRelations()
    .where((subject) =>
      subject.lessons.some((lesson) =>
        lesson.progresses.some((progress) => progress.userId.eq(userId)),
      ),
    )
    .all();

  return subjects.map(normalizeSubjectRow);
}
