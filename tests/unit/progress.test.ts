import {
  buildSubjectLessonProgress,
  calculateProgressPercentage,
  computeSubjectProgressFromLessons,
  sortGroupedSubjects,
  toggleLessonIdInList,
  UserSubjectLessonProgressOrder,
} from "@/features/progress/lib/progress";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";
import { describe, expect, it } from "vitest";

const makeSubject = (overrides: {
  id: string;
  name: string;
  lessons: number;
  semesterNumber: number;
  courseName: string;
}): Subject => ({
  id: overrides.id,
  slug: overrides.name.toLowerCase(),
  number: 1,
  name: overrides.name,
  description: null,
  category: overrides.courseName,
  lessons: overrides.lessons,
  lessonsDurationSeconds: 0,
  firstLessonId: `${overrides.id}-l1`,
  prerequisites: [],
  books: [],
  tracks: [
    {
      number: 1,
      course: {
        slug: overrides.courseName.toLowerCase(),
        name: overrides.courseName,
        alternativeName: null,
      },
      semester: {
        id: `sem-${overrides.semesterNumber}`,
        number: overrides.semesterNumber,
      },
    },
  ],
});

describe("progress domain helpers", () => {
  it("toggles lesson IDs cleanly without mutating the source array", () => {
    const initial = ["l1", "l2"];
    expect(toggleLessonIdInList(initial, "l3")).toEqual(["l1", "l2", "l3"]);
    expect(toggleLessonIdInList(initial, "l1")).toEqual(["l2"]);
    expect(initial).toEqual(["l1", "l2"]);
  });

  it("calculates percentages safely and clamps out-of-range values", () => {
    expect(calculateProgressPercentage(0, 0)).toBe(0);
    expect(calculateProgressPercentage(0, 10)).toBe(0);
    expect(calculateProgressPercentage(1, 3)).toBe(33);
    expect(calculateProgressPercentage(2, 3)).toBe(67);
    expect(calculateProgressPercentage(15, 10)).toBe(100);
    expect(calculateProgressPercentage(-2, 10)).toBe(0);
  });

  it("builds subject progress from completed IDs and total lessons", () => {
    expect(buildSubjectLessonProgress(["l1", "l2"], 4)).toEqual({
      percentage: 50,
      completed: 2,
      completedIds: ["l1", "l2"],
      total: 4,
    });
  });

  it("computes subject progress locally from lesson list and completed set", () => {
    const lessons = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
    const completed = new Set(["b", "d", "unrelated-lesson"]);

    expect(computeSubjectProgressFromLessons(lessons, completed)).toEqual({
      percentage: 50,
      completed: 2,
      completedIds: ["b", "d"],
      total: 4,
    });
  });

  it("sorts grouped subjects by progress, semester, and course name", () => {
    const calc = makeSubject({
      id: "s1",
      name: "Cálculo",
      lessons: 10,
      semesterNumber: 2,
      courseName: "Matemática",
    });
    const prog = makeSubject({
      id: "s2",
      name: "Programação",
      lessons: 4,
      semesterNumber: 1,
      courseName: "Ciência da Computação",
    });

    const entries: UserSubjectProgressEntry[] = [
      { lessonIds: ["1", "2"], subject: calc, lastLessonId: "2" },
      { lessonIds: ["3", "4", "5"], subject: prog, lastLessonId: "5" },
    ];

    expect(
      sortGroupedSubjects(entries, UserSubjectLessonProgressOrder.Progress).map(
        (s) => s.id,
      ),
    ).toEqual(["s2", "s1"]);

    expect(
      sortGroupedSubjects(entries, UserSubjectLessonProgressOrder.Semester).map(
        (s) => s.id,
      ),
    ).toEqual(["s2", "s1"]);

    expect(
      sortGroupedSubjects(entries, UserSubjectLessonProgressOrder.Course).map(
        (s) => s.id,
      ),
    ).toEqual(["s2", "s1"]);
  });
});
