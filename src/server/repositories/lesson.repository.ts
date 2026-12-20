import "server-only";

import { db } from "@/server/db/client";
import type { LessonModel } from "@/server/models/lesson.model";
import type { SubjectModel } from "@/server/models/subject.model";
import { parseJsonArrayColumn } from "@/server/repositories/json-column";
import { normalizeSubjectDetailRow } from "@/server/repositories/subject.repository";
import { z } from "zod";

const lessonJsonSchema = z.object({
  id: z.string(),
  subjectId: z.string(),
  number: z.number(),
  name: z.string(),
  durationSeconds: z.number().nullable(),
  embedUrl: z.string(),
});

export interface LessonStudyBundleModel {
  subject: SubjectModel;
  lessons: LessonModel[];
}

export async function getLessonModelsBySubjectId(
  subjectId: string,
): Promise<LessonModel[]> {
  return await db.orm.public.Lesson.where({ subjectId })
    .orderBy((lesson) => lesson.number.asc())
    .select("id", "subjectId", "number", "name", "durationSeconds", "embedUrl")
    .limit(500)
    .all();
}

/**
 * Fetches the published Subject (with books, prerequisites, tracks) AND all
 * lessons belonging to it in a single non-correlated SQL CTE query (1 DB op).
 */
export async function getLessonStudyBundleByLessonIdModel(
  lessonId: string,
): Promise<LessonStudyBundleModel | null> {
  const plan = db.raw.sql`
    WITH target_subject AS (
      SELECT
        s."id",
        s."slug",
        s."name",
        s."description",
        s."category",
        s."lessonsCount",
        s."lessonsDurationSeconds",
        s."firstLessonId"
      FROM "public"."lesson" l
      INNER JOIN "public"."subject" s ON s."id" = l."subjectId"
      WHERE l."id" = ${lessonId}
        AND s."isPublished" = true
      LIMIT 1
    ),
    subject_books AS (
      SELECT
        sb."subjectId",
        json_agg(
          json_build_object(
            'id', sb."id",
            'name', sb."name",
            'url', sb."url"
          )
          ORDER BY sb."id" ASC
        ) AS "books"
      FROM "public"."subject_book" sb
      INNER JOIN target_subject ts ON ts."id" = sb."subjectId"
      GROUP BY sb."subjectId"
    ),
    subject_prerequisites AS (
      SELECT
        sp."dependentId" AS "subjectId",
        json_agg(
          json_build_object(
            'id', prereq."id",
            'slug', prereq."slug",
            'name', prereq."name"
          )
        ) AS "prerequisites"
      FROM "public"."subject_prerequisite" sp
      INNER JOIN target_subject ts ON ts."id" = sp."dependentId"
      INNER JOIN "public"."subject" prereq
        ON prereq."id" = sp."prerequisiteId" AND prereq."isPublished" = true
      INNER JOIN "public"."course" c
        ON c."id" = sp."courseId" AND c."isPublished" = true
      GROUP BY sp."dependentId"
    ),
    subject_tracks AS (
      SELECT
        ss."subjectId",
        json_agg(
          json_build_object(
            'number', ss."number",
            'semester', json_build_object(
              'id', sem."id",
              'number', sem."number",
              'course', json_build_object(
                'slug', c."slug",
                'name', c."name",
                'alternativeName', c."alternativeName"
              )
            )
          )
          ORDER BY c."name" ASC, sem."number" ASC, ss."number" ASC
        ) AS "tracks"
      FROM "public"."semester_subject" ss
      INNER JOIN target_subject ts ON ts."id" = ss."subjectId"
      INNER JOIN "public"."semester" sem ON sem."id" = ss."semesterId"
      INNER JOIN "public"."course" c
        ON c."id" = sem."courseId" AND c."isPublished" = true
      GROUP BY ss."subjectId"
    ),
    subject_lessons AS (
      SELECT
        l."subjectId",
        json_agg(
          json_build_object(
            'id', l."id",
            'subjectId', l."subjectId",
            'number', l."number",
            'name', l."name",
            'durationSeconds', l."durationSeconds",
            'embedUrl', l."embedUrl"
          )
          ORDER BY l."number" ASC
        ) AS "lessons"
      FROM "public"."lesson" l
      INNER JOIN target_subject ts ON ts."id" = l."subjectId"
      GROUP BY l."subjectId"
    )
    SELECT
      ts."id",
      ts."slug",
      ts."name",
      ts."description",
      ts."category",
      ts."lessonsCount",
      ts."lessonsDurationSeconds",
      ts."firstLessonId",
      COALESCE(sb."books", '[]'::json) AS "books",
      COALESCE(sp."prerequisites", '[]'::json) AS "prerequisites",
      COALESCE(st."tracks", '[]'::json) AS "tracks",
      COALESCE(sl."lessons", '[]'::json) AS "lessons"
    FROM target_subject ts
    LEFT JOIN subject_books sb ON sb."subjectId" = ts."id"
    LEFT JOIN subject_prerequisites sp ON sp."subjectId" = ts."id"
    LEFT JOIN subject_tracks st ON st."subjectId" = ts."id"
    LEFT JOIN subject_lessons sl ON sl."subjectId" = ts."id"
    LIMIT 1
  `
    .returnsRow({
      id: "pg/text@1",
      slug: "pg/text@1",
      name: "pg/text@1",
      description: { codecId: "pg/text@1", nullable: true },
      category: { codecId: "pg/text@1", nullable: true },
      lessonsCount: "pg/int4@1",
      lessonsDurationSeconds: "pg/int4@1",
      firstLessonId: { codecId: "pg/text@1", nullable: true },
      books: "pg/json@1",
      prerequisites: "pg/json@1",
      tracks: "pg/json@1",
      lessons: "pg/json@1",
    })
    .build();

  const [row] = await db.query(plan);
  if (!row) {
    return null;
  }

  return {
    subject: normalizeSubjectDetailRow(row),
    lessons: parseJsonArrayColumn(
      row.lessons,
      lessonJsonSchema,
      "lessonStudyBundle.lessons",
    ),
  };
}
