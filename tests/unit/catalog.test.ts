import { summarizeCourse, summarizeSemester } from "@/features/courses/lib/catalog";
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
      {
        id: "s1b",
        number: 2,
        subjectsDurationSeconds: 14400,
        info: {
          course: {
            slug: "ciencia-da-computacao",
            name: "Ciência da Computação",
            alternativeName: "Computação",
          },
        },
        subjects: [
          {
            id: "sub4",
            number: 1,
            name: "Estruturas de Dados",
            lessons: 15,
            lessonsDurationSeconds: 14400,
            books: [
              { id: "b3", name: "Algoritmos", url: "https://example.com/3" },
              { id: "b4", name: "Estruturas", url: "https://example.com/4" },
            ],
            prerequisites: [{ id: "sub2", name: "Matemática Discreta", number: 2 }],
            info: {
              course: {
                slug: "ciencia-da-computacao",
                name: "Ciência da Computação",
                alternativeName: "Computação",
              },
              semester: { id: "s1b", number: 2 },
            },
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
