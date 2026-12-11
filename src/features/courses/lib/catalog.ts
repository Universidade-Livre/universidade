import { Course } from "@/shared/types/course/course.interface";
import { Subject } from "@/shared/types/course/subject.interface";

export interface CourseSummary {
  course: Course;
  semestersCount: number;
  subjectsCount: number;
  lessonsCount: number;
  totalDurationSeconds: number;
  booksCount: number;
  prerequisitesCount: number;
}

export interface CatalogTotals {
  coursesCount: number;
  semestersCount: number;
  subjectsCount: number;
  lessonsCount: number;
  totalDurationSeconds: number;
  booksCount: number;
}

export interface DisciplineCatalogItem {
  subject: Subject;
  courseSlug: string;
  courseName: string;
  semesterNumber: number;
}

export const normalizeSearchText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export const summarizeCourse = (course: Course): CourseSummary => {
  let subjectsCount = 0;
  let lessonsCount = 0;
  let totalDurationSeconds = 0;
  let booksCount = 0;
  let prerequisitesCount = 0;

  for (const semester of course.semesters) {
    subjectsCount += semester.subjects.length;
    for (const subject of semester.subjects) {
      lessonsCount += subject.lessons;
      totalDurationSeconds += subject.lessonsDurationSeconds;
      booksCount += subject.books.length;
      prerequisitesCount += subject.prerequisites.length;
    }
  }

  return {
    course,
    semestersCount: course.semesters.length,
    subjectsCount,
    lessonsCount,
    totalDurationSeconds,
    booksCount,
    prerequisitesCount,
  };
};

export const computeCatalogTotals = (summaries: readonly CourseSummary[]): CatalogTotals =>
  summaries.reduce<CatalogTotals>(
    (acc, summary) => ({
      coursesCount: acc.coursesCount + 1,
      semestersCount: acc.semestersCount + summary.semestersCount,
      subjectsCount: acc.subjectsCount + summary.subjectsCount,
      lessonsCount: acc.lessonsCount + summary.lessonsCount,
      totalDurationSeconds: acc.totalDurationSeconds + summary.totalDurationSeconds,
      booksCount: acc.booksCount + summary.booksCount,
    }),
    {
      coursesCount: 0,
      semestersCount: 0,
      subjectsCount: 0,
      lessonsCount: 0,
      totalDurationSeconds: 0,
      booksCount: 0,
    },
  );

export const flattenCatalogDisciplines = (courses: readonly Course[]): DisciplineCatalogItem[] =>
  courses.flatMap((course) =>
    course.semesters.flatMap((semester) =>
      semester.subjects.map((subject) => ({
        subject,
        courseSlug: course.slug,
        courseName: course.alternativeName || course.name,
        semesterNumber: semester.number,
      })),
    ),
  );

export const filterCatalogDisciplines = (
  items: readonly DisciplineCatalogItem[],
  filters: {
    query: string;
    courseSlug: string;
    semesterNumber: number | null;
  },
): DisciplineCatalogItem[] => {
  const normalizedQuery = normalizeSearchText(filters.query);

  return items.filter((item) => {
    if (filters.courseSlug !== "all" && item.courseSlug !== filters.courseSlug) {
      return false;
    }

    if (filters.semesterNumber !== null && item.semesterNumber !== filters.semesterNumber) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeSearchText(
      `${item.subject.name} ${item.courseName} ${item.subject.books.map((b) => b.name).join(" ")}`,
    );
    return haystack.includes(normalizedQuery);
  });
};
