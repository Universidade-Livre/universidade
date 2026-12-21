import "server-only";

import type { Models } from "@/server/db/contract.d";
import { db } from "@/server/db/client";
import { parseJsonArrayColumn } from "@/server/repositories/json-column";
import type { Scalars } from "@prisma/orm-postgres/family-contract/types";
import { z } from "zod";

type LessonRow = Scalars<Models.public_Lesson>;
type UserLessonProgressRow = Scalars<Models.public_UserLessonProgress>;

const lessonIdItemSchema = z.string();

export interface UserSubjectProgressSnapshotRow {
  subjectId: LessonRow["subjectId"];
  lastLessonId: LessonRow["id"] | null;
  lessonIds: Array<LessonRow["id"]>;
}

export interface ToggleUserLessonProgressResult {
  userId: UserLessonProgressRow["userId"];
  lessonId: UserLessonProgressRow["lessonId"];
  subjectId: LessonRow["subjectId"];
  completed: boolean;
  completedCount: number;
  lastLessonId: LessonRow["id"] | null;
}

export const normalizeUserProgressSnapshotRow = (row: {
  subjectId: string;
  lastLessonId: string | null;
  lessonIds: unknown;
}): UserSubjectProgressSnapshotRow => ({
  subjectId: row.subjectId,
  lastLessonId: row.lastLessonId,
  lessonIds: parseJsonArrayColumn(
    row.lessonIds,
    lessonIdItemSchema,
    "userProgress.lessonIds",
  ),
});

/**
 * Fetches the user's complete progress snapshot derived solely from
 * user_lesson_progress (Single Source of Truth) in 1 SQL operation.
 */
export async function getUserProgressSnapshotModel(
  userId: string,
): Promise<UserSubjectProgressSnapshotRow[]> {
  const plan = db.raw.sql`
    SELECT
      l."subjectId",
      (ARRAY_AGG(l."id" ORDER BY ulp."completedAt" DESC, l."number" DESC, l."id" DESC))[1] AS "lastLessonId",
      json_agg(l."id" ORDER BY l."number" ASC) AS "lessonIds"
    FROM "public"."user_lesson_progress" ulp
    INNER JOIN "public"."lesson" l ON l."id" = ulp."lessonId"
    INNER JOIN "public"."subject" s ON s."id" = l."subjectId"
    WHERE ulp."userId" = ${userId}
      AND s."isPublished" = true
    GROUP BY l."subjectId"
    ORDER BY MAX(ulp."completedAt") DESC, l."subjectId" ASC
    LIMIT 500
  `
    .returnsRow({
      subjectId: "pg/text@1",
      lastLessonId: { codecId: "pg/text@1", nullable: true },
      lessonIds: "pg/json@1",
    })
    .build();

  const rows = await db.query(plan);
  return rows.map(normalizeUserProgressSnapshotRow);
}

/**
 * Atomically toggles a lesson's completion status in user_lesson_progress
 * and returns the derived subject state in 1 PostgreSQL statement.
 */
export async function toggleUserLessonProgressModelByUserIdAndLessonId(
  userId: string,
  lessonId: string,
): Promise<ToggleUserLessonProgressResult | null> {
  const plan = db.raw.sql`
    WITH target_lesson AS (
      SELECT l."id", l."subjectId"
      FROM "public"."lesson" l
      INNER JOIN "public"."subject" s ON s."id" = l."subjectId"
      WHERE l."id" = ${lessonId}
        AND s."isPublished" = true
      LIMIT 1
    ),
    deleted_progress AS (
      DELETE FROM "public"."user_lesson_progress" ulp
      USING target_lesson tl
      WHERE ulp."userId" = ${userId} AND ulp."lessonId" = tl."id"
      RETURNING ulp."lessonId", tl."subjectId"
    ),
    inserted_progress AS (
      INSERT INTO "public"."user_lesson_progress" ("userId", "lessonId")
      SELECT ${userId}, tl."id"
      FROM target_lesson tl
      WHERE NOT EXISTS (SELECT 1 FROM deleted_progress)
      ON CONFLICT ("userId", "lessonId") DO NOTHING
      RETURNING "lessonId"
    ),
    remaining_completed AS (
      SELECT ulp."lessonId", ulp."completedAt", l."number"
      FROM "public"."user_lesson_progress" ulp
      INNER JOIN "public"."lesson" l ON l."id" = ulp."lessonId"
      INNER JOIN target_lesson tl ON tl."subjectId" = l."subjectId"
      WHERE ulp."userId" = ${userId}
        AND ulp."lessonId" NOT IN (SELECT "lessonId" FROM deleted_progress)
    )
    SELECT
      tl."id" AS "lessonId",
      tl."subjectId",
      EXISTS (SELECT 1 FROM inserted_progress) AS "completed",
      (
        (SELECT COUNT(*)::int FROM remaining_completed)
        + (SELECT COUNT(*)::int FROM inserted_progress)
      ) AS "completedCount",
      CASE
        WHEN EXISTS (SELECT 1 FROM inserted_progress) THEN tl."id"
        ELSE (
          SELECT rc."lessonId"
          FROM remaining_completed rc
          ORDER BY rc."completedAt" DESC, rc."number" DESC, rc."lessonId" DESC
          LIMIT 1
        )
      END AS "lastLessonId"
    FROM target_lesson tl
  `
    .returnsRow({
      lessonId: "pg/text@1",
      subjectId: "pg/text@1",
      completed: "pg/bool@1",
      completedCount: "pg/int4@1",
      lastLessonId: { codecId: "pg/text@1", nullable: true },
    })
    .build();

  const [row] = await db.query(plan);
  if (!row) {
    return null;
  }

  return {
    userId,
    lessonId: row.lessonId,
    subjectId: row.subjectId,
    completed: row.completed,
    completedCount: row.completedCount,
    lastLessonId: row.lastLessonId,
  };
}

/**
 * Atomically syncs a batch of guest lesson IDs into user_lesson_progress
 * for published subjects in 1 idempotent SQL statement.
 */
export async function syncUserLessonProgressModels(
  userId: string,
  lessonIds: string[],
): Promise<number> {
  if (lessonIds.length === 0) {
    return 0;
  }

  const plan = db.raw.sql`
    WITH inserted_progress AS (
      INSERT INTO "public"."user_lesson_progress" ("userId", "lessonId")
      SELECT ${userId}, l."id"
      FROM "public"."lesson" l
      INNER JOIN "public"."subject" s ON s."id" = l."subjectId"
      WHERE s."isPublished" = true
        AND l."id" IN (
          SELECT jsonb_array_elements_text(${JSON.stringify(lessonIds)}::jsonb)
        )
      ON CONFLICT ("userId", "lessonId") DO NOTHING
      RETURNING "lessonId"
    )
    SELECT COUNT(*)::int AS "syncedCount"
    FROM inserted_progress
  `
    .returnsRow({
      syncedCount: "pg/int4@1",
    })
    .build();

  const [row] = await db.query(plan);
  return row?.syncedCount ?? 0;
}
