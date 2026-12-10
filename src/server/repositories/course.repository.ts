import "server-only";

import { db } from "@/server/db/client";
import { CourseModel } from "@/server/models/course.model";
import { SubjectModel } from "@/server/models/subject.model";

export async function getCourseModelBySlug(courseSlug: string): Promise<CourseModel | null> {
  const course = await db.orm.public.Course
    .where({ slug: courseSlug })
    .include("semesters", (semester) =>
      semester
        .orderBy((s) => s.number.asc())
        .include("course", (c) => c.select("slug", "name", "alternativeName"))
        .include("subjects", (subject) =>
          subject
            .orderBy((s) => s.number.asc())
            .include("books")
            .include("lessons", (lesson) => lesson.select("id", "durationSeconds"))
            .include("semester", (sem) =>
              sem
                .select("id", "number")
                .include("course", (c) => c.select("slug", "name", "alternativeName")),
            )
            .include("dependents", (dep) =>
              dep.include("prerequisite", (prereq) => prereq.select("id", "name", "number")),
            ),
        ),
    )
    .first();

  if (!course) {
    return null;
  }

  return {
    ...course,
    semesters: course.semesters.map((semester) => ({
      ...semester,
      course: semester.course ?? {
        slug: course.slug,
        name: course.name,
        alternativeName: course.alternativeName,
      },
      subjects: semester.subjects.map((subject): SubjectModel => {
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
      }),
    })),
  };
}
