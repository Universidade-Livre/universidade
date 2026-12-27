import type useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import type { SidebarSemesterEntry } from "@/features/progress/lib/course-progress-summary";
import type { Course } from "@/shared/types/course/course.interface";

export type CourseSemester = Course["semesters"][number];

export type GetSubjectLessonProgress = ReturnType<
  typeof useUserSubjectLessonProgress
>["getSubjectLessonProgress"];

export type SemesterEntry = SidebarSemesterEntry;