import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("server-only", () => ({}));
vi.mock("@/server/db/client", () => ({ db: {} }));

import { toCourseFromModel } from "@/server/mappers/course.mapper";
import { normalizeCourseRow } from "@/server/repositories/course.repository";
import {
  parseJsonArrayColumn,
  parseJsonColumn,
} from "@/server/repositories/json-column";
import {
  normalizeCatalogSubjectRow,
  normalizeSubjectDetailRow,
} from "@/server/repositories/subject.repository";
import { normalizeUserProgressSnapshotRow } from "@/server/repositories/user-lesson-progress.repository";
import {
  courseParamsSchema,
  lessonParamsSchema,
  subjectParamsSchema,
} from "@/shared/schemas/params.schema";

describe("json-column helpers", () => {
  const itemSchema = z.object({ id: z.string(), count: z.number().int() });

  it("validates already-decoded arrays and JSON-encoded strings", () => {
    expect(
      parseJsonArrayColumn([{ id: "a", count: 2 }], itemSchema, "items"),
    ).toEqual([{ id: "a", count: 2 }]);

    expect(
      parseJsonArrayColumn('[{"id":"b","count":3}]', itemSchema, "items"),
    ).toEqual([{ id: "b", count: 3 }]);
  });

  it("treats null and undefined as empty arrays", () => {
    expect(parseJsonArrayColumn(null, itemSchema, "items")).toEqual([]);
    expect(parseJsonArrayColumn(undefined, itemSchema, "items")).toEqual([]);
  });

  it("throws a clear contextual error on malformed JSON strings or mismatched shapes", () => {
    expect(() =>
      parseJsonArrayColumn("{broken json", itemSchema, "course.semesters"),
    ).toThrow(/course\.semesters/);

    expect(() =>
      parseJsonArrayColumn([{ id: "a", count: "not-a-number" }], itemSchema, "course.semesters"),
    ).toThrow(/course\.semesters/);

    expect(() =>
      parseJsonColumn({ wrong: true }, itemSchema, "payload"),
    ).toThrow(/payload/);
  });
});

describe("repository row normalizers", () => {
  it("normalizes a course row with description, nested semesters, books, and prerequisites", () => {
    const model = normalizeCourseRow({
      id: "course-1",
      slug: "ciencia-da-computacao",
      name: "Ciência da Computação",
      alternativeName: "Computação",
      description: "Trilha completa de fundamentos de computação.",
      semesters: [
        {
          id: "sem-1",
          number: 1,
          subjects: [
            {
              number: 1,
              id: "sub-1",
              slug: "circuitos-digitais",
              name: "Circuitos Digitais",
              category: "Computação",
              lessonsCount: 12,
              lessonsDurationSeconds: 7200,
              firstLessonId: "l-1",
              books: [{ id: "b-1", name: "Livro 1", url: "https://example.com/1" }],
            },
            {
              number: 2,
              id: "sub-2",
              slug: "arquitetura",
              name: "Arquitetura",
              category: "Computação",
              lessonsCount: 10,
              lessonsDurationSeconds: 3600,
              firstLessonId: "l-2",
              books: [],
            },
          ],
        },
      ],
      prerequisites: [
        {
          dependentId: "sub-2",
          id: "sub-1",
          slug: "circuitos-digitais",
          name: "Circuitos Digitais",
        },
      ],
    });

    expect(model.description).toBe("Trilha completa de fundamentos de computação.");
    expect(model.semesters[0]?.subjects[1]?.prerequisites).toEqual([
      {
        id: "sub-1",
        slug: "circuitos-digitais",
        name: "Circuitos Digitais",
        number: 1,
      },
    ]);

    const dto = toCourseFromModel(model);
    expect(dto.description).toBe("Trilha completa de fundamentos de computação.");
    expect(dto.semesters[0]?.subjectsDurationSeconds).toBe(10800);
  });

  it("normalizes subject detail and catalog rows from both decoded arrays and JSON strings", () => {
    const detail = normalizeSubjectDetailRow({
      id: "sub-1",
      slug: "calculo-i",
      name: "Cálculo I",
      description: "Limites, derivadas e integrais.",
      category: "Matemática",
      lessonsCount: 25,
      lessonsDurationSeconds: 18000,
      firstLessonId: "l-1",
      books: JSON.stringify([{ id: "b-1", name: "Guidorizzi", url: "https://example.com/g" }]),
      prerequisites: [],
      tracks: JSON.stringify([
        {
          number: 3,
          semester: {
            id: "sem-1",
            number: 1,
            course: {
              slug: "matematica",
              name: "Matemática",
              alternativeName: null,
            },
          },
        },
      ]),
    });

    expect(detail.number).toBe(3);
    expect(detail.books).toHaveLength(1);
    expect(detail.tracks[0]?.semester.course.slug).toBe("matematica");

    const standalone = normalizeCatalogSubjectRow({
      id: "sub-free",
      slug: "programacao-web",
      name: "Programação Web",
      description: null,
      category: "Desenvolvimento",
      lessonsCount: 8,
      lessonsDurationSeconds: 4800,
      firstLessonId: null,
      tracks: [],
    });

    expect(standalone.number).toBe(0);
    expect(standalone.tracks).toEqual([]);
  });

  it("normalizes user progress snapshot rows and rejects non-string lesson IDs", () => {
    expect(
      normalizeUserProgressSnapshotRow({
        subjectId: "sub-1",
        lastLessonId: "l-2",
        lessonIds: ["l-1", "l-2"],
      }),
    ).toEqual({
      subjectId: "sub-1",
      lastLessonId: "l-2",
      lessonIds: ["l-1", "l-2"],
    });

    expect(() =>
      normalizeUserProgressSnapshotRow({
        subjectId: "sub-1",
        lastLessonId: null,
        lessonIds: [123],
      }),
    ).toThrow(/userProgress\.lessonIds/);
  });
});

describe("route parameter schemas aligned with DB constraints", () => {
  it("enforces canonical lowercase kebab-case slugs on course routes", () => {
    expect(
      courseParamsSchema.safeParse({ courseSlug: "ciencia-da-computacao" }).success,
    ).toBe(true);
    expect(
      courseParamsSchema.safeParse({ courseSlug: "Invalid_Slug" }).success,
    ).toBe(false);
    expect(
      courseParamsSchema.safeParse({ courseSlug: "bad--slug" }).success,
    ).toBe(false);
  });

  it("accepts both slugs and cuid2 IDs on subject and lesson routes while rejecting malformed values", () => {
    expect(
      subjectParamsSchema.safeParse({ subjectSlug: "calculo-i" }).success,
    ).toBe(true);
    expect(
      subjectParamsSchema.safeParse({ subjectSlug: "cmlpywywf0002s1cmybmv7jhy" }).success,
    ).toBe(true);
    expect(
      subjectParamsSchema.safeParse({ subjectSlug: "../etc/passwd" }).success,
    ).toBe(false);
    expect(
      lessonParamsSchema.safeParse({ lessonId: "cmlpywywf0002s1cmybmv7jhy" }).success,
    ).toBe(true);
    expect(
      lessonParamsSchema.safeParse({ lessonId: "bad id with spaces" }).success,
    ).toBe(false);
  });
});
