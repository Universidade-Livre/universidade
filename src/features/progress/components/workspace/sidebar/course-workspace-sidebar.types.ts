import type useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import type { computeSemesterProgress } from "@/features/progress/lib/course-progress-summary";
import type { Course } from "@/shared/types/course/course.interface";

export type CourseSemester = Course["semesters"][number];
export type CourseSubject = CourseSemester["subjects"][number];

export type GetSubjectLessonProgress = ReturnType<
  typeof useUserSubjectLessonProgress
>["getSubjectLessonProgress"];

export type SubjectLessonProgress = ReturnType<GetSubjectLessonProgress>;
export type SemesterProgressMetrics = ReturnType<
  typeof computeSemesterProgress
>;

export interface SubjectProgressEntry {
  subject: CourseSubject;
  completed: number;
  total: number;
}

export interface SemesterEntry {
  semester: CourseSemester;
  metrics: SemesterProgressMetrics;
  subjects: SubjectProgressEntry[];
}