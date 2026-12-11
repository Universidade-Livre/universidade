import "server-only";

import { db } from "@/server/db/client";
import { CourseModel } from "@/server/models/course.model";
import { normalizeSubjectRow, RawSubjectRow } from "@/server/repositories/subject.repository";

type RawCourseRow = {
  id: string;
  slug: string;
  name: string;
  alternativeName: string | null;
  semesters: Array<{
    id: string;
    number: number;
    course: {
      slug: string;
      name: string;
      alternativeName: string | null;
    } | null;
    subjects: RawSubjectRow[];
  }>;
};

const courseWithRelations = () =>
  db.orm.public.Course.include("semesters", (semester) =>
    semester
      .orderBy((s) => s.number.asc())
      .include("course", (c) => c.select("slug", "name", "alternativeName"))
      .include("subjects", (subject) =>
        subject
          .orderBy((s) => s.number.asc())
          .include("books")
          .include("lessons", (lesson) =>
            lesson.select("id", "durationSeconds").orderBy((l) => l.number.asc()),
          )
          .include("semester", (sem) =>
            sem
              .select("id", "number")
              .include("course", (c) => c.select("slug", "name", "alternativeName")),
          )
          .include("dependents", (dep) =>
            dep.include("prerequisite", (prereq) => prereq.select("id", "name", "number")),
          ),
      ),
  );

const normalizeCourseRow = (course: RawCourseRow): CourseModel => ({
  id: course.id,
  slug: course.slug,
  name: course.name,
  alternativeName: course.alternativeName,
  semesters: course.semesters.map((semester) => ({
    ...semester,
    course: semester.course ?? {
      slug: course.slug,
      name: course.name,
      alternativeName: course.alternativeName,
    },
    subjects: semester.subjects.map(normalizeSubjectRow),
  })),
});

export async function getCourseModelBySlug(courseSlug: string): Promise<CourseModel | null> {
  const course = await courseWithRelations().where({ slug: courseSlug }).first();
  return course ? normalizeCourseRow(course) : null;
}

export async function getAllCourseModels(): Promise<CourseModel[]> {
  const courses = await courseWithRelations()
    .orderBy((course) => course.name.asc())
    .all();

  return courses.map(normalizeCourseRow);
}
