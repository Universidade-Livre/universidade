import {
  computeCourseProgress,
  computeSemesterProgress,
  findNextSubjectInSemester,
} from "@/features/progress/lib/course-progress-summary";
import { buildSubjectLessonProgress } from "@/features/progress/lib/progress";
import { Course } from "@/shared/types/course/course.interface";
import { Semester } from "@/shared/types/course/semester.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { describe, expect, it } from "vitest";

const makeSubject = (
  id: string,
  number: number,
  lessons: number,
  durationSeconds = 3600,
): Subject => ({
  id,
  number,
  name: `Disciplina ${number}`,
  lessons,
  lessonsDurationSeconds: durationSeconds,
  books: [],
  prerequisites: [],
  info: {
    course: { slug: "cc", name: "Ciência da Computação", alternativeName: null },
    semester: { id: "sem-1", number: 1 },
  },
});

const makeSemester = (number: number, subjects: Subject[]): Semester => ({
  id: `sem-${number}`,
  number,
  subjects,
  subjectsDurationSeconds: subjects.reduce(
    (acc, item) => acc + item.lessonsDurationSeconds,
    0,
  ),
  info: {
    course: { slug: "cc", name: "Ciência da Computação", alternativeName: null },
  },
});

describe("course progress summary helpers", () => {
  it("computes semester and course metrics across multiple subjects", () => {
    const sub1 = makeSubject("sub-1", 1, 4, 1800);
    const sub2 = makeSubject("sub-2", 2, 6, 3600);
    const sub3 = makeSubject("sub-3", 1, 10, 5400);

    const sem1 = makeSemester(1, [sub1, sub2]);
    const sem2 = makeSemester(2, [sub3]);

    const course: Course = {
      id: "course-1",
      slug: "cc",
      name: "Ciência da Computação",
      alternativeName: null,
      semesters: [sem1, sem2],
    };

    const progressMap = new Map<string, string[]>([
      ["sub-1", ["1", "2", "3", "4"]], // 4/4 (complete)
      ["sub-2", ["5", "6"]], // 2/6 (in progress)
    ]);

    const getSubjectProgress = (subjectId: string, total = 0) =>
      buildSubjectLessonProgress(progressMap.get(subjectId) ?? [], total);

    expect(computeSemesterProgress(sem1, getSubjectProgress)).toEqual({
      completedLessons: 6,
      totalLessons: 10,
      percentage: 60,
      completedSubjects: 1,
      inProgressSubjects: 1,
      totalSubjects: 2,
    });

    expect(computeCourseProgress(course, getSubjectProgress)).toEqual({
      completedLessons: 6,
      totalLessons: 20,
      percentage: 30,
      completedSubjects: 1,
      totalSubjects: 3,
      totalDurationSeconds: 10800,
    });
  });

  it("prioritizes in-progress subjects over unstarted or completed ones", () => {
    const completed = makeSubject("sub-1", 1, 4);
    const inProgress = makeSubject("sub-2", 2, 5);
    const unstarted = makeSubject("sub-3", 3, 5);
    const semester = makeSemester(1, [completed, unstarted, inProgress]);

    const progressMap = new Map<string, string[]>([
      ["sub-1", ["a", "b", "c", "d"]],
      ["sub-2", ["e"]],
    ]);

    const getSubjectProgress = (subjectId: string, total = 0) =>
      buildSubjectLessonProgress(progressMap.get(subjectId) ?? [], total);

    expect(findNextSubjectInSemester(semester, getSubjectProgress)?.id).toBe(
      "sub-2",
    );

    // When none is in progress, picks first unstarted in number order
    expect(
      findNextSubjectInSemester(semester, (_id, total = 0) =>
        buildSubjectLessonProgress([], total),
      )?.id,
    ).toBe("sub-1");
  });
});
