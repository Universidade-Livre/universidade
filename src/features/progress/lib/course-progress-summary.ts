import { summarizeCourse } from "@/features/courses/lib/catalog";
import { calculateProgressPercentage } from "@/features/progress/lib/progress";
import { Course } from "@/shared/types/course/course.interface";
import { Semester } from "@/shared/types/course/semester.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";

export interface StudyHubCourseItem {
  id: string;
  slug: string;
  name: string;
  semestersCount: number;
  subjectsCount: number;
  lessonsCount: number;
  totalDurationSeconds: number;
  booksCount: number;
  subjects: Array<{ id: string; lessons: number }>;
}

export const toStudyHubCourseItem = (course: Course): StudyHubCourseItem => {
  const summary = summarizeCourse(course);
  const subjects: Array<{ id: string; lessons: number }> = [];

  for (const semester of course.semesters) {
    for (const subject of semester.subjects) {
      subjects.push({ id: subject.id, lessons: subject.lessons });
    }
  }

  return {
    id: course.id,
    slug: course.slug,
    name: course.name,
    semestersCount: summary.semestersCount,
    subjectsCount: summary.subjectsCount,
    lessonsCount: summary.lessonsCount,
    totalDurationSeconds: summary.totalDurationSeconds,
    booksCount: summary.booksCount,
    subjects,
  };
};

export const computeStudyHubCourseProgress = (
  item: StudyHubCourseItem,
  getSubjectProgress: GetSubjectProgressFn,
): { completedLessons: number; totalLessons: number; percentage: number } => {
  let completedLessons = 0;
  let totalLessons = 0;

  for (const subject of item.subjects) {
    const progress = getSubjectProgress(subject.id, subject.lessons);
    completedLessons += progress.completed;
    totalLessons += progress.total;
  }

  return {
    completedLessons,
    totalLessons,
    percentage: calculateProgressPercentage(completedLessons, totalLessons),
  };
};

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

export interface SidebarSemesterEntry {
  semester: Semester;
  metrics: SemesterProgressMetrics;
  subjects: Array<{
    subject: Subject;
    completed: number;
    total: number;
  }>;
}

export const buildSidebarSemesterEntries = (
  semesters: readonly Semester[],
  getSubjectLessonProgress: GetSubjectProgressFn,
): SidebarSemesterEntry[] => {
  const orderedSemesters = [...semesters]
    .sort((a, b) => a.number - b.number)
    .map((semester) => ({
      ...semester,
      subjects: [...semester.subjects].sort((a, b) => a.number - b.number),
    }));

  return orderedSemesters.map((semester) => {
    const progressBySubjectId = new Map<string, UserSubjectLessonProgress>();

    const getCachedProgress: GetSubjectProgressFn = (subjectId, lessons) => {
      const cached = progressBySubjectId.get(subjectId);
      if (cached !== undefined) {
        return cached;
      }
      const computed = getSubjectLessonProgress(subjectId, lessons);
      progressBySubjectId.set(subjectId, computed);
      return computed;
    };

    const metrics = computeSemesterProgress(semester, getCachedProgress);
    const subjects = semester.subjects.map((subject) => {
      const progress =
        progressBySubjectId.get(subject.id) ??
        getSubjectLessonProgress(subject.id, subject.lessons);

      return {
        subject,
        completed: progress.completed,
        total: progress.total,
      };
    });

    return { semester, metrics, subjects };
  });
};
