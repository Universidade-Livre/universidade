import "server-only";

import { db } from "@/server/db/client";
import { LessonModel } from "@/server/models/lesson.model";

export async function getLessonModelsBySubjectId(subjectId: string): Promise<LessonModel[]> {
  const lessons = await db.orm.public.Lesson
    .where({ subjectId })
    .orderBy((lesson) => lesson.number.asc())
    .include("subject", (subject) =>
      subject
        .select("id", "number", "name")
        .include("semester", (semester) =>
          semester
            .select("id", "number")
            .include("course", (course) => course.select("slug", "name", "alternativeName")),
        ),
    )
    .all();

  return lessons.map((lesson): LessonModel => {
    if (!lesson.subject?.semester?.course) {
      throw new Error(`Lesson ${lesson.id} is missing subject/semester/course relation.`);
    }

    return {
      ...lesson,
      subject: {
        id: lesson.subject.id,
        number: lesson.subject.number,
        name: lesson.subject.name,
        semester: {
          id: lesson.subject.semester.id,
          number: lesson.subject.semester.number,
          course: lesson.subject.semester.course,
        },
      },
    };
  });
}

export async function getLessonModelsByUserId(userId: string): Promise<Array<Pick<LessonModel, "id">>> {
  return await db.orm.public.Lesson
    .where((lesson) => lesson.progresses.some((progress) => progress.userId.eq(userId)))
    .orderBy((lesson) => lesson.number.asc())
    .select("id")
    .all();
}
