import "server-only";

import { db } from "@/server/db/client";
import type {
  SubjectModel,
  SubjectScalars,
  SubjectTrackModel,
} from "@/server/models/subject.model";
import { parseJsonArrayColumn } from "@/server/repositories/json-column";
import { z } from "zod";

const subjectBookJsonSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string(),
});

const subjectPrerequisiteJsonSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
});

const subjectTrackJsonSchema = z.object({
  number: z.number().int(),
  semester: z.object({
    id: z.string(),
    number: z.number().int(),
    course: z.object({
      slug: z.string(),
      name: z.string(),
      alternativeName: z.string().nullable(),
    }),
  }),
});

type SubjectBaseRow = Pick<
  SubjectScalars,
  | "id"
  | "slug"
  | "name"
  | "description"
  | "category"
  | "lessonsCount"
  | "lessonsDurationSeconds"
  | "firstLessonId"
>;

export interface RawSubjectDetailFlatRow extends SubjectBaseRow {
  books: unknown;
  prerequisites: unknown;
  tracks: unknown;
}

export interface RawCatalogSubjectFlatRow extends SubjectBaseRow {
  tracks: unknown;
}

const SUBJECT_CATALOG_ROW_CODECS = {
  id: "pg/text@1",
  slug: "pg/text@1",
  name: "pg/text@1",
  description: { codecId: "pg/text@1", nullable: true },
  category: { codecId: "pg/text@1", nullable: true },
  lessonsCount: "pg/int4@1",
  lessonsDurationSeconds: "pg/int4@1",
  firstLessonId: { codecId: "pg/text@1", nullable: true },
  tracks: "pg/json@1",
} as const;

export const normalizeSubjectDetailRow = (
  subject: RawSubjectDetailFlatRow,
): SubjectModel => {
  const tracks: SubjectTrackModel[] = parseJsonArrayColumn(
    subject.tracks,
    subjectTrackJsonSchema,
    "subject.tracks",
  );
  const books = parseJsonArrayColumn(
    subject.books,
    subjectBookJsonSchema,
    "subject.books",
  );
  const prerequisites = parseJsonArrayColumn(
    subject.prerequisites,
    subjectPrerequisiteJsonSchema,
    "subject.prerequisites",
  );

  return {
    id: subject.id,
    slug: subject.slug,
    name: subject.name,
    description: subject.description,
    category: subject.category,
    number: tracks[0]?.number ?? 0,
    lessonsCount: subject.lessonsCount,
    lessonsDurationSeconds: subject.lessonsDurationSeconds,
    firstLessonId: subject.firstLessonId,
    books,
    tracks,
    prerequisites: prerequisites.map((prereq) => ({
      id: prereq.id,
      slug: prereq.slug,
      name: prereq.name,
      number: 0,
    })),
  };
};

export const normalizeCatalogSubjectRow = (
  subject: RawCatalogSubjectFlatRow,
): SubjectModel => {
  const tracks: SubjectTrackModel[] = parseJsonArrayColumn(
    subject.tracks,
    subjectTrackJsonSchema,
    "subject.tracks",
  );

  return {
    id: subject.id,
    slug: subject.slug,
    name: subject.name,
    description: subject.description,
    category: subject.category,
    number: tracks[0]?.number ?? 0,
    lessonsCount: subject.lessonsCount,
    lessonsDurationSeconds: subject.lessonsDurationSeconds,
    firstLessonId: subject.firstLessonId,
    books: [],
    prerequisites: [],
    tracks,
  };
};

// Single non-correlated CTE query for the full subject catalog (both tracked and standalone courses).
const buildAllCatalogSubjectsPlan = () =>
  db.raw.sql`
    WITH subject_tracks AS (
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
      INNER JOIN "public"."semester" sem ON sem."id" = ss."semesterId"
      INNER JOIN "public"."course" c
        ON c."id" = sem."courseId" AND c."isPublished" = true
      GROUP BY ss."subjectId"
    )
    SELECT
      s."id",
      s."slug",
      s."name",
      s."description",
      s."category",
      s."lessonsCount",
      s."lessonsDurationSeconds",
      s."firstLessonId",
      COALESCE(st."tracks", '[]'::json) AS "tracks"
    FROM "public"."subject" s
    LEFT JOIN subject_tracks st ON st."subjectId" = s."id"
    WHERE s."isPublished" = true
    ORDER BY s."name" ASC
    LIMIT 1000
  `
    .returnsRow(SUBJECT_CATALOG_ROW_CODECS)
    .build();

export async function getAllCatalogSubjectModels(): Promise<SubjectModel[]> {
  const rows = await db.query(buildAllCatalogSubjectsPlan());
  return rows.map(normalizeCatalogSubjectRow);
}

export async function getSubjectFirstLessonIdModel(
  slugOrId: string,
): Promise<string | null> {
  const plan = db.raw.sql`
    SELECT COALESCE(
      s."firstLessonId",
      (
        SELECT l."id"
        FROM "public"."lesson" l
        WHERE l."subjectId" = s."id"
        ORDER BY l."number" ASC
        LIMIT 1
      )
    ) AS "firstLessonId"
    FROM "public"."subject" s
    WHERE s."isPublished" = true
      AND (s."slug" = ${slugOrId} OR s."id" = ${slugOrId})
    ORDER BY (s."slug" = ${slugOrId}) DESC
    LIMIT 1
  `
    .returnsRow({
      firstLessonId: { codecId: "pg/text@1", nullable: true },
    })
    .build();

  const [row] = await db.query(plan);
  return row?.firstLessonId ?? null;
}

export async function getLessonSubjectMappingsByLessonIds(
  lessonIds: string[],
): Promise<Array<{ id: string; subjectId: string }>> {
  if (lessonIds.length === 0) {
    return [];
  }

  const plan = db.raw.sql`
    SELECT l."id", l."subjectId"
    FROM "public"."lesson" l
    INNER JOIN "public"."subject" s
      ON s."id" = l."subjectId" AND s."isPublished" = true
    WHERE l."id" IN (
      SELECT jsonb_array_elements_text(${JSON.stringify(lessonIds)}::jsonb)
    )
    ORDER BY l."number" ASC
    LIMIT 1000
  `
    .returnsRow({
      id: "pg/text@1",
      subjectId: "pg/text@1",
    })
    .build();

  return await db.query(plan);
}
