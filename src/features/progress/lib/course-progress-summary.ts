import { calculateProgressPercentage } from "@/features/progress/lib/progress";
import { Course } from "@/shared/types/course/course.interface";
import { Semester } from "@/shared/types/course/semester.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";

export type GetSubjectProgressFn = (
  subjectId: string,
  fallbackTotalLessons?: number,
) => UserSubjectLessonProgress;

export interface SemesterProgressMetrics {
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  completedSubjects: number;
  inProgressSubjects: number;
  totalSubjects: number;
}

export interface CourseProgressMetrics {
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  completedSubjects: number;
  totalSubjects: number;
  totalDurationSeconds: number;
}

export const computeSemesterProgress = (
  semester: Semester,
  getSubjectProgress: GetSubjectProgressFn,
): SemesterProgressMetrics => {
  let completedLessons = 0;
  let totalLessons = 0;
  let completedSubjects = 0;
  let inProgressSubjects = 0;

  for (const subject of semester.subjects) {
    const progress = getSubjectProgress(subject.id, subject.lessons);
    completedLessons += progress.completed;
    totalLessons += progress.total;

    if (progress.total > 0 && progress.completed >= progress.total) {
      completedSubjects += 1;
    } else if (progress.completed > 0) {
      inProgressSubjects += 1;
    }
  }

  return {
    completedLessons,
    totalLessons,
    percentage: calculateProgressPercentage(completedLessons, totalLessons),
    completedSubjects,
    inProgressSubjects,
    totalSubjects: semester.subjects.length,
  };
};

export const computeCourseProgress = (
  course: Course,
  getSubjectProgress: GetSubjectProgressFn,
): CourseProgressMetrics => {
  let completedLessons = 0;
  let totalLessons = 0;
  let completedSubjects = 0;
  let totalSubjects = 0;
  let totalDurationSeconds = 0;

  for (const semester of course.semesters) {
    const semesterMetrics = computeSemesterProgress(semester, getSubjectProgress);
    completedLessons += semesterMetrics.completedLessons;
    totalLessons += semesterMetrics.totalLessons;
    completedSubjects += semesterMetrics.completedSubjects;
    totalSubjects += semesterMetrics.totalSubjects;
    totalDurationSeconds += semester.subjectsDurationSeconds;
  }

  return {
    completedLessons,
    totalLessons,
    percentage: calculateProgressPercentage(completedLessons, totalLessons),
    completedSubjects,
    totalSubjects,
    totalDurationSeconds,
  };
};

export const findNextSubjectInSemester = (
  semester: Semester,
  getSubjectProgress: GetSubjectProgressFn,
): Subject | null => {
  if (semester.subjects.length === 0) {
    return null;
  }

  const orderedSubjects = [...semester.subjects].sort(
    (a, b) => a.number - b.number,
  );

  const inProgress = orderedSubjects.find((subject) => {
    const progress = getSubjectProgress(subject.id, subject.lessons);
    return progress.completed > 0 && progress.completed < progress.total;
  });
  if (inProgress) {
    return inProgress;
  }

  const notStarted = orderedSubjects.find((subject) => {
    const progress = getSubjectProgress(subject.id, subject.lessons);
    return progress.completed === 0;
  });
  return notStarted ?? orderedSubjects[0];
};
