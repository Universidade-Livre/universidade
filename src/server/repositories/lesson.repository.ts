import "server-only";

import { db } from "@/server/db/client";
import { LessonModel } from "@/server/models/lesson.model";

export async function getLessonSubjectIdById(
  lessonId: string,
): Promise<string | null> {
  const lesson = await db.orm.public.Lesson.where({ id: lessonId })
    .select("subjectId")
    .first();

  return lesson?.subjectId ?? null;
}

export async function getLessonModelsBySubjectId(
  subjectId: string,
): Promise<LessonModel[]> {
  return await db.orm.public.Lesson.where({ subjectId })
    .orderBy((lesson) => lesson.number.asc())
    .select("id", "subjectId", "number", "name", "durationSeconds", "embedUrl")
    .all();
}

export async function getLessonModelsByUserId(
  userId: string,
): Promise<Array<Pick<LessonModel, "id">>> {
  return await db.orm.public.Lesson.where((lesson) =>
    lesson.progresses.some((progress) => progress.userId.eq(userId)),
  )
    .select("id")
    .all();
}
