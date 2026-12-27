import { Course } from "@/shared/types/course/course.interface";
import { Semester } from "@/shared/types/course/semester.interface";

export interface SemesterSummary {
  semester: Semester;
  subjectsCount: number;
  lessonsCount: number;
  totalDurationSeconds: number;
  booksCount: number;
  prerequisitesCount: number;
}

export interface CourseSummary {
  course: Course;
  semestersCount: number;
  subjectsCount: number;
  lessonsCount: number;
  totalDurationSeconds: number;
  booksCount: number;
  prerequisitesCount: number;
}

export interface CourseTrackCardItem {
  id: string;
  slug: string;
  name: string;
  alternativeName: string | null;
  subjectsCount: number;
}

export const toCourseTrackCardItem = (
  course: Course,
): CourseTrackCardItem => ({
  id: course.id,
  slug: course.slug,
  name: course.name,
  alternativeName: course.alternativeName,
  subjectsCount: summarizeCourse(course).subjectsCount,
});

export const summarizeSemester = (semester: Semester): SemesterSummary => {
  let lessonsCount = 0;
  let totalDurationSeconds = 0;
  let booksCount = 0;
  let prerequisitesCount = 0;

  for (const subject of semester.subjects) {
    lessonsCount += subject.lessons;
    totalDurationSeconds += subject.lessonsDurationSeconds;
    booksCount += subject.books.length;
    prerequisitesCount += subject.prerequisites.length;
  }

  return {
    semester,
    subjectsCount: semester.subjects.length,
    lessonsCount,
    totalDurationSeconds,
    booksCount,
    prerequisitesCount,
  };
};

export const summarizeCourse = (course: Course): CourseSummary => {
  let subjectsCount = 0;
  let lessonsCount = 0;
  let totalDurationSeconds = 0;
  let booksCount = 0;
  let prerequisitesCount = 0;

  for (const semester of course.semesters) {
    const semesterSummary = summarizeSemester(semester);
    subjectsCount += semesterSummary.subjectsCount;
    lessonsCount += semesterSummary.lessonsCount;
    totalDurationSeconds += semesterSummary.totalDurationSeconds;
    booksCount += semesterSummary.booksCount;
    prerequisitesCount += semesterSummary.prerequisitesCount;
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
