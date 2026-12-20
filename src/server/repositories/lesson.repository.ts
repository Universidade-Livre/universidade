import "server-only";

import { db } from "@/server/db/client";
import type { LessonModel } from "@/server/models/lesson.model";

export async function getLessonSubjectIdById(
  lessonId: string,
): Promise<string | null> {
  const plan = db.sql.public.lesson
    .innerJoin(db.sql.public.subject, (f, fns) =>
      fns.eq(f.lesson.subjectId, f.subject.id),
    )
    .select((f) => ({ subjectId: f.lesson.subjectId }))
    .where((f, fns) =>
      fns.and(
        fns.eq(f.lesson.id, lessonId),
        fns.eq(f.subject.isPublished, true),
      ),
    )
    .limit(1)
    .build();

  const [row] = await db.query(plan);
  return row?.subjectId ?? null;
}

export async function getLessonModelsBySubjectId(
  subjectId: string,
): Promise<LessonModel[]> {
  return await db.orm.public.Lesson.where({ subjectId })
    .orderBy((lesson) => lesson.number.asc())
    .select("id", "subjectId", "number", "name", "durationSeconds", "embedUrl")
    .all();
}
