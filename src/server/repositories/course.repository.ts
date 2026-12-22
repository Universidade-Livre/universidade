import "server-only";

import { db } from "@/server/db/client";
import type { CourseModel, CourseScalars } from "@/server/models/course.model";
import type { SubjectModel } from "@/server/models/subject.model";
import { parseJsonArrayColumn } from "@/server/repositories/json-column";
import { z } from "zod";

const courseBookJsonSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string(),
});

const courseSubjectJsonSchema = z.object({
  number: z.number().int(),
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string().nullable().optional().default(null),
  category: z.string().nullable(),
  lessonsCount: z.number().int(),
  lessonsDurationSeconds: z.number().int(),
  firstLessonId: z.string().nullable(),
  books: z.array(courseBookJsonSchema).default([]),
});

const courseSemesterJsonSchema = z.object({
  id: z.string(),
  number: z.number().int(),
  subjects: z.array(courseSubjectJsonSchema).default([]),
});

const coursePrerequisiteJsonSchema = z.object({
  dependentId: z.string(),
  id: z.string(),
  slug: z.string(),
  name: z.string(),
});

export interface RawCourseFlatRow
  extends Pick<
    CourseScalars,
    "id" | "slug" | "name" | "alternativeName" | "description"
  > {
  semesters: unknown;
  prerequisites: unknown;
}

const COURSE_ROW_CODECS = {
  id: "pg/text@1",
  slug: "pg/text@1",
  name: "pg/text@1",
  alternativeName: { codecId: "pg/text@1", nullable: true },
  description: { codecId: "pg/text@1", nullable: true },
  semesters: "pg/json@1",
  prerequisites: "pg/json@1",
} as const;

export const normalizeCourseRow = (course: RawCourseFlatRow): CourseModel => {
  const courseInfo = {
    slug: course.slug,
    name: course.name,
    alternativeName: course.alternativeName,
  };

  const semesters = parseJsonArrayColumn(
    course.semesters,
    courseSemesterJsonSchema,
    "course.semesters",
  );
  const prerequisites = parseJsonArrayColumn(
    course.prerequisites,
    coursePrerequisiteJsonSchema,
    "course.prerequisites",
  );

  const placementNumberBySubjectId = new Map<string, number>();
  for (const semester of semesters) {
    for (const subject of semester.subjects) {
      if (!placementNumberBySubjectId.has(subject.id)) {
        placementNumberBySubjectId.set(subject.id, subject.number);
      }
    }
  }

  const prerequisitesByDependentId = new Map<
    string,
    Array<Pick<SubjectModel, "id" | "slug" | "name" | "number">>
  >();
  for (const relation of prerequisites) {
    const list = prerequisitesByDependentId.get(relation.dependentId) ?? [];
    list.push({
      id: relation.id,
      slug: relation.slug,
      name: relation.name,
      number: placementNumberBySubjectId.get(relation.id) ?? 0,
    });
    prerequisitesByDependentId.set(relation.dependentId, list);
  }

  return {
    id: course.id,
    slug: course.slug,
    name: course.name,
    alternativeName: course.alternativeName,
    description: course.description,
    semesters: semesters.map((semester) => ({
      id: semester.id,
      number: semester.number,
      course: courseInfo,
      subjects: semester.subjects.map((subject): SubjectModel => ({
        id: subject.id,
        slug: subject.slug,
        name: subject.name,
        description: subject.description ?? null,
        category: subject.category,
        number: subject.number,
        lessonsCount: subject.lessonsCount,
        lessonsDurationSeconds: subject.lessonsDurationSeconds,
        firstLessonId: subject.firstLessonId,
        books: subject.books,
        prerequisites: prerequisitesByDependentId.get(subject.id) ?? [],
        tracks: [
          {
            number: subject.number,
            semester: {
              id: semester.id,
              number: semester.number,
              course: courseInfo,
            },
          },
        ],
      })),
    })),
  };
};

// Single non-correlated CTE query (1 DB operation) avoiding nested correlated subqueries.
const buildAllCoursesPlan = () =>
  db.raw.sql`
    WITH subject_books AS (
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
      GROUP BY sb."subjectId"
    ),
    semester_subjects AS (
      SELECT
        ss."semesterId",
        json_agg(
          json_build_object(
            'number', ss."number",
            'id', s."id",
            'slug', s."slug",
            'name', s."name",
            'description', s."description",
            'category', s."category",
            'lessonsCount', s."lessonsCount",
            'lessonsDurationSeconds', s."lessonsDurationSeconds",
            'firstLessonId', s."firstLessonId",
            'books', COALESCE(sb."books", '[]'::json)
          )
          ORDER BY ss."number" ASC
        ) AS "subjects"
      FROM "public"."semester_subject" ss
      INNER JOIN "public"."subject" s
        ON s."id" = ss."subjectId" AND s."isPublished" = true
      LEFT JOIN subject_books sb ON sb."subjectId" = s."id"
      GROUP BY ss."semesterId"
    ),
    course_semesters AS (
      SELECT
        sem."courseId",
        json_agg(
          json_build_object(
            'id', sem."id",
            'number', sem."number",
            'subjects', COALESCE(ss."subjects", '[]'::json)
          )
          ORDER BY sem."number" ASC
        ) AS "semesters"
      FROM "public"."semester" sem
      LEFT JOIN semester_subjects ss ON ss."semesterId" = sem."id"
      GROUP BY sem."courseId"
    ),
    course_prerequisites AS (
      SELECT
        sp."courseId",
        json_agg(
          json_build_object(
            'dependentId', sp."dependentId",
            'id', s."id",
            'slug', s."slug",
            'name', s."name"
          )
        ) AS "prerequisites"
      FROM "public"."subject_prerequisite" sp
      INNER JOIN "public"."subject" dep
        ON dep."id" = sp."dependentId" AND dep."isPublished" = true
      INNER JOIN "public"."subject" s
        ON s."id" = sp."prerequisiteId" AND s."isPublished" = true
      GROUP BY sp."courseId"
    )
    SELECT
      c."id",
      c."slug",
      c."name",
      c."alternativeName",
      c."description",
      COALESCE(cs."semesters", '[]'::json) AS "semesters",
      COALESCE(cp."prerequisites", '[]'::json) AS "prerequisites"
    FROM "public"."course" c
    LEFT JOIN course_semesters cs ON cs."courseId" = c."id"
    LEFT JOIN course_prerequisites cp ON cp."courseId" = c."id"
    WHERE c."isPublished" = true
    ORDER BY c."name" ASC
    LIMIT 100
  `
    .returnsRow(COURSE_ROW_CODECS)
    .build();

export async function getAllCourseModels(): Promise<CourseModel[]> {
  const courses = await db.query(buildAllCoursesPlan());
  return courses.map(normalizeCourseRow);
}
