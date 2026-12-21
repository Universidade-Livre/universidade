import {
  buildCourseProgressSummary,
  filterCourseProgressSemesters,
} from "@/features/progress/lib/course-progress";
import { buildSubjectLessonProgress } from "@/features/progress/lib/progress";
import { Course } from "@/shared/types/course/course.interface";
import { describe, expect, it } from "vitest";

const sampleCourse: Course = {
  id: "c1",
  slug: "ciencia-da-computacao",
  name: "Ciência da Computação",
  alternativeName: "Computação",
  description: null,
  semesters: [
    {
      id: "s1",
      number: 1,
      subjectsDurationSeconds: 7200,
      subjects: [
        {
          id: "sub1",
          slug: "circuitos-digitais",
          number: 1,
          name: "Circuitos Digitais",
          description: null,
          category: "Computação",
          lessons: 4,
          lessonsDurationSeconds: 3600,
          firstLessonId: "l1",
          books: [],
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
          slug: "algebra-linear",
          number: 2,
          name: "Álgebra Linear",
          description: null,
          category: "Computação",
          lessons: 4,
          lessonsDurationSeconds: 3600,
          firstLessonId: "l5",
          books: [],
          prerequisites: [],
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
      id: "s2",
      number: 2,
      subjectsDurationSeconds: 3600,
      subjects: [
        {
          id: "sub3",
          slug: "estruturas-de-dados",
          number: 1,
          name: "Estruturas de Dados",
          description: null,
          category: "Computação",
          lessons: 2,
          lessonsDurationSeconds: 3600,
          firstLessonId: "l9",
          books: [],
          prerequisites: [],
          tracks: [
            {
              number: 1,
              course: {
                slug: "ciencia-da-computacao",
                name: "Ciência da Computação",
                alternativeName: "Computação",
              },
              semester: { id: "s2", number: 2 },
            },
          ],
        },
      ],
    },
  ],
};

describe("course progress workspace helpers", () => {
  it("computes course-wide and stage-level progress and selects next in-progress subject", () => {
    const progressBySubject: Record<string, string[]> = {
      sub1: ["l1", "l2", "l3", "l4"],
      sub2: ["l5"],
    };

    const summary = buildCourseProgressSummary(sampleCourse, (subjectId, total = 0) =>
      buildSubjectLessonProgress(progressBySubject[subjectId] ?? [], total),
    );

    expect(summary.totalLessons).toBe(10);
    expect(summary.completedLessons).toBe(5);
    expect(summary.percentage).toBe(50);
    expect(summary.totalSubjects).toBe(3);
    expect(summary.completedSubjects).toBe(1);
    expect(summary.inProgressSubjects).toBe(1);
    expect(summary.notStartedSubjects).toBe(1);
    expect(summary.nextSubject?.id).toBe("sub2");
    expect(summary.semesters[0]?.percentage).toBe(63);
    expect(summary.semesters[1]?.percentage).toBe(0);
  });

  it("filters stages and subjects by status, stage number, and accent-insensitive query", () => {
    const summary = buildCourseProgressSummary(sampleCourse, (subjectId, total = 0) =>
      buildSubjectLessonProgress(subjectId === "sub1" ? ["l1", "l2", "l3", "l4"] : [], total),
    );

    expect(
      filterCourseProgressSemesters(summary.semesters, {
        status: "completed",
        semesterNumber: null,
        query: "",
      }).map((s) => s.subjects.map((sub) => sub.subject.id)),
    ).toEqual([["sub1"]]);

    expect(
      filterCourseProgressSemesters(summary.semesters, {
        status: "all",
        semesterNumber: null,
        query: "algebra",
      }).map((s) => s.subjects.map((sub) => sub.subject.id)),
    ).toEqual([["sub2"]]);

    expect(
      filterCourseProgressSemesters(summary.semesters, {
        status: "all",
        semesterNumber: 2,
        query: "",
      }).map((s) => s.semester.number),
    ).toEqual([2]);
  });
});
