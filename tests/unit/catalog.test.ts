import { summarizeCourse, summarizeSemester } from "@/features/courses/lib/catalog";
import { Course } from "@/shared/types/course/course.interface";
import { describe, expect, it } from "vitest";

const sampleCourses: Course[] = [
  {
    id: "c1",
    slug: "ciencia-da-computacao",
    name: "Ciência da Computação",
    alternativeName: "Computação",
    description: null,
    semesters: [
      {
        id: "s1",
        number: 1,
        subjectsDurationSeconds: 10800,
        subjects: [
          {
            id: "sub1",
            slug: "circuitos-digitais",
            number: 1,
            name: "Circuitos Digitais",
            description: null,
            category: "Computação",
            lessons: 12,
            lessonsDurationSeconds: 7200,
            firstLessonId: "l1",
            books: [{ id: "b1", name: "Sistemas Digitais", url: "https://example.com/1" }],
            prerequisites: [],
            tracks: [
              {
                number: 1,
                course: {
                  slug: "ciencia-da-computacao",
                  name: "Ciência da Computação",
                  alternativeName: "Computação",
                },
                semester: { id: "s1", number: 1 },
              },
            ],
          },
          {
            id: "sub2",
            slug: "matematica-discreta",
            number: 2,
            name: "Matemática Discreta",
            description: null,
            category: "Computação",
            lessons: 8,
            lessonsDurationSeconds: 3600,
            firstLessonId: "l13",
            books: [],
            prerequisites: [
              { id: "sub1", slug: "circuitos-digitais", name: "Circuitos Digitais", number: 1 },
            ],
            tracks: [
              {
                number: 2,
                course: {
                  slug: "ciencia-da-computacao",
                  name: "Ciência da Computação",
                  alternativeName: "Computação",
                },
                semester: { id: "s1", number: 1 },
              },
            ],
          },
        ],
      },
      {
        id: "s1b",
        number: 2,
        subjectsDurationSeconds: 14400,
        subjects: [
          {
            id: "sub4",
            slug: "estruturas-de-dados",
            number: 1,
            name: "Estruturas de Dados",
            description: null,
            category: "Computação",
            lessons: 15,
            lessonsDurationSeconds: 14400,
            firstLessonId: "l21",
            books: [
              { id: "b3", name: "Algoritmos", url: "https://example.com/3" },
              { id: "b4", name: "Estruturas", url: "https://example.com/4" },
            ],
            prerequisites: [
              { id: "sub2", slug: "matematica-discreta", name: "Matemática Discreta", number: 2 },
            ],
            tracks: [
              {
                number: 1,
                course: {
                  slug: "ciencia-da-computacao",
                  name: "Ciência da Computação",
                  alternativeName: "Computação",
                },
                semester: { id: "s1b", number: 2 },
              },
            ],
          },
        ],
      },
    ],
  },
];

describe("courses catalog helpers", () => {
  it("summarizes individual stages accurately", () => {
    const firstStage = summarizeSemester(sampleCourses[0]!.semesters[0]!);
    expect(firstStage).toMatchObject({
      subjectsCount: 2,
      lessonsCount: 20,
      totalDurationSeconds: 10800,
      booksCount: 1,
      prerequisitesCount: 1,
    });
  });

  it("summarizes full course metrics across stages accurately", () => {
    const summary = summarizeCourse(sampleCourses[0]!);
    expect(summary).toMatchObject({
      semestersCount: 2,
      subjectsCount: 3,
      lessonsCount: 35,
      totalDurationSeconds: 25200,
      booksCount: 3,
      prerequisitesCount: 2,
    });
  });
});
