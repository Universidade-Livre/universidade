import {
  computeCatalogTotals,
  filterCatalogDisciplines,
  flattenCatalogDisciplines,
  summarizeCourse,
} from "@/features/courses/lib/catalog";
import { Course } from "@/shared/types/course/course.interface";
import { describe, expect, it } from "vitest";

const sampleCourses: Course[] = [
  {
    id: "c1",
    slug: "ciencia-da-computacao",
    name: "Ciência da Computação",
    alternativeName: "Computação",
    semesters: [
      {
        id: "s1",
        number: 1,
        subjectsDurationSeconds: 10800,
        info: {
          course: {
            slug: "ciencia-da-computacao",
            name: "Ciência da Computação",
            alternativeName: "Computação",
          },
        },
        subjects: [
          {
            id: "sub1",
            number: 1,
            name: "Circuitos Digitais",
            lessons: 12,
            lessonsDurationSeconds: 7200,
            books: [{ id: "b1", name: "Sistemas Digitais", url: "https://example.com/1" }],
            prerequisites: [],
            info: {
              course: {
                slug: "ciencia-da-computacao",
                name: "Ciência da Computação",
                alternativeName: "Computação",
              },
              semester: { id: "s1", number: 1 },
            },
          },
          {
            id: "sub2",
            number: 2,
            name: "Matemática Discreta",
            lessons: 8,
            lessonsDurationSeconds: 3600,
            books: [],
            prerequisites: [{ id: "sub1", name: "Circuitos Digitais", number: 1 }],
            info: {
              course: {
                slug: "ciencia-da-computacao",
                name: "Ciência da Computação",
                alternativeName: "Computação",
              },
              semester: { id: "s1", number: 1 },
            },
          },
        ],
      },
    ],
  },
  {
    id: "c2",
    slug: "matematica",
    name: "Matemática",
    alternativeName: null,
    semesters: [
      {
        id: "s2",
        number: 2,
        subjectsDurationSeconds: 18000,
        info: {
          course: {
            slug: "matematica",
            name: "Matemática",
            alternativeName: null,
          },
        },
        subjects: [
          {
            id: "sub3",
            number: 1,
            name: "Cálculo I",
            lessons: 20,
            lessonsDurationSeconds: 18000,
            books: [{ id: "b2", name: "Cálculo Volume 1", url: "https://example.com/2" }],
            prerequisites: [],
            info: {
              course: {
                slug: "matematica",
                name: "Matemática",
                alternativeName: null,
              },
              semester: { id: "s2", number: 2 },
            },
          },
        ],
      },
    ],
  },
];

describe("courses catalog helpers", () => {
  it("summarizes a course and computes global totals accurately", () => {
    const summaries = sampleCourses.map(summarizeCourse);
    expect(summaries[0]).toMatchObject({
      semestersCount: 1,
      subjectsCount: 2,
      lessonsCount: 20,
      totalDurationSeconds: 10800,
      booksCount: 1,
      prerequisitesCount: 1,
    });

    expect(computeCatalogTotals(summaries)).toEqual({
      coursesCount: 2,
      semestersCount: 2,
      subjectsCount: 3,
      lessonsCount: 40,
      totalDurationSeconds: 28800,
      booksCount: 2,
    });
  });

  it("filters flattened disciplines with accent-insensitive search, course, and stage", () => {
    const items = flattenCatalogDisciplines(sampleCourses);
    expect(items).toHaveLength(3);

    expect(
      filterCatalogDisciplines(items, {
        query: "calculo",
        courseSlug: "all",
        semesterNumber: null,
      }).map((i) => i.subject.id),
    ).toEqual(["sub3"]);

    expect(
      filterCatalogDisciplines(items, {
        query: "",
        courseSlug: "ciencia-da-computacao",
        semesterNumber: 1,
      }).map((i) => i.subject.id),
    ).toEqual(["sub1", "sub2"]);

    expect(
      filterCatalogDisciplines(items, {
        query: "",
        courseSlug: "matematica",
        semesterNumber: 1,
      }),
    ).toHaveLength(0);
  });
});
