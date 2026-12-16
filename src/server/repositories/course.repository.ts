import "server-only";

import { db } from "@/server/db/client";
import { CourseModel } from "@/server/models/course.model";
import { SubjectModel } from "@/server/models/subject.model";

type RawCourseSubjectRow = {
  number: number;
  subject: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    category: string | null;
    lessonsCount: number;
    lessonsDurationSeconds: number;
    firstLessonId: string | null;
    books: Array<{ id: string; name: string; url: string }>;
  } | null;
};

type RawCoursePrerequisiteRow = {
  dependentId: string;
  prerequisite: {
    id: string;
    slug: string;
    name: string;
  } | null;
};

type RawCourseRow = {
  id: string;
  slug: string;
  name: string;
  alternativeName: string | null;
  semesters: Array<{
    id: string;
    number: number;
    subjects: RawCourseSubjectRow[];
  }>;
  prerequisites: RawCoursePrerequisiteRow[];
};

const courseWithRelations = () =>
  db.orm.public.Course.select("id", "slug", "name", "alternativeName")
    .include("semesters", (semester) =>
      semester
        .select("id", "number")
        .orderBy((s) => s.number.asc())
        .include("subjects", (semesterSubject) =>
          semesterSubject
            .select("number")
            .orderBy((ss) => ss.number.asc())
            .include("subject", (subject) =>
              subject
                .select(
                  "id",
                  "slug",
                  "name",
                  "description",
                  "category",
                  "lessonsCount",
                  "lessonsDurationSeconds",
                  "firstLessonId",
                )
                .include("books", (book) => book.select("id", "name", "url")),
            ),
        ),
    )
    .include("prerequisites", (prereq) =>
      prereq
        .select("dependentId")
        .include("prerequisite", (sub) => sub.select("id", "slug", "name")),
    );

const normalizeCourseRow = (course: RawCourseRow): CourseModel => {
  const courseInfo = {
    slug: course.slug,
    name: course.name,
    alternativeName: course.alternativeName,
  };

  const placementNumberBySubjectId = new Map<string, number>();
  for (const semester of course.semesters) {
    for (const entry of semester.subjects) {
      if (entry.subject && !placementNumberBySubjectId.has(entry.subject.id)) {
        placementNumberBySubjectId.set(entry.subject.id, entry.number);
      }
    }
  }

  const prerequisitesByDependentId = new Map<
    string,
    Array<Pick<SubjectModel, "id" | "slug" | "name" | "number">>
  >();
  for (const relation of course.prerequisites) {
    if (!relation.prerequisite) {
      continue;
    }

    const list = prerequisitesByDependentId.get(relation.dependentId) ?? [];
    list.push({
      id: relation.prerequisite.id,
      slug: relation.prerequisite.slug,
      name: relation.prerequisite.name,
      number: placementNumberBySubjectId.get(relation.prerequisite.id) ?? 0,
    });
    prerequisitesByDependentId.set(relation.dependentId, list);
  }

  return {
    id: course.id,
    slug: course.slug,
    name: course.name,
    alternativeName: course.alternativeName,
    semesters: course.semesters.map((semester) => ({
      id: semester.id,
      number: semester.number,
      course: courseInfo,
      subjects: semester.subjects.flatMap((entry): SubjectModel[] => {
        if (!entry.subject) {
          return [];
        }

        const subject = entry.subject;
        return [
          {
            id: subject.id,
            slug: subject.slug,
            name: subject.name,
            description: subject.description,
            category: subject.category,
            number: entry.number,
            lessonsCount: subject.lessonsCount,
            lessonsDurationSeconds: subject.lessonsDurationSeconds,
            firstLessonId: subject.firstLessonId,
            books: subject.books,
            prerequisites: prerequisitesByDependentId.get(subject.id) ?? [],
            tracks: [
              {
                number: entry.number,
                semester: {
                  id: semester.id,
                  number: semester.number,
                  course: courseInfo,
                },
              },
            ],
          },
        ];
      }),
    })),
  };
};

export async function getCourseModelBySlug(
  courseSlug: string,
): Promise<CourseModel | null> {
  const course = await courseWithRelations().where({ slug: courseSlug }).first();
  return course ? normalizeCourseRow(course) : null;
}

export async function getAllCourseModels(): Promise<CourseModel[]> {
  const courses = await courseWithRelations()
    .orderBy((course) => course.name.asc())
    .all();

  return courses.map(normalizeCourseRow);
}
