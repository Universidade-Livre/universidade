import { calculateProgressPercentage } from "@/features/progress/lib/progress";
import { Course } from "@/shared/types/course/course.interface";
import { Semester } from "@/shared/types/course/semester.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";

export type ProgressStatusFilter =
  | "all"
  | "in_progress"
  | "not_started"
  | "completed";

export interface SubjectWithProgress {
  subject: Subject;
  progress: UserSubjectLessonProgress;
  status: Exclude<ProgressStatusFilter, "all">;
}

export interface SemesterWithProgress {
  semester: Semester;
  subjects: SubjectWithProgress[];
  totalLessons: number;
  completedLessons: number;
  percentage: number;
  completedSubjects: number;
  inProgressSubjects: number;
  totalDurationSeconds: number;
}

export interface CourseProgressSummary {
  course: Course;
  semesters: SemesterWithProgress[];
  totalLessons: number;
  completedLessons: number;
  percentage: number;
  totalSubjects: number;
  completedSubjects: number;
  inProgressSubjects: number;
  notStartedSubjects: number;
  totalDurationSeconds: number;
  nextSubject: Subject | null;
}

export type SubjectProgressResolver = (
  subjectId: string,
  fallbackTotalLessons?: number,
) => UserSubjectLessonProgress;

export const normalizeProgressQuery = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export const resolveSubjectStatus = (
  progress: UserSubjectLessonProgress,
): Exclude<ProgressStatusFilter, "all"> => {
  if (progress.total > 0 && progress.percentage >= 100) {
    return "completed";
  }
  if (progress.completed > 0 || progress.percentage > 0) {
    return "in_progress";
  }
  return "not_started";
};

export const buildCourseProgressSummary = (
  course: Course,
  getSubjectProgress: SubjectProgressResolver,
): CourseProgressSummary => {
  let totalLessons = 0;
  let completedLessons = 0;
  let totalSubjects = 0;
  let completedSubjects = 0;
  let inProgressSubjects = 0;
  let notStartedSubjects = 0;
  let totalDurationSeconds = 0;
  let firstInProgress: Subject | null = null;
  let firstNotStarted: Subject | null = null;
  let firstAvailable: Subject | null = null;

  const sortedSemesters = [...course.semesters].sort(
    (a, b) => a.number - b.number,
  );

  const semesters: SemesterWithProgress[] = sortedSemesters.map((semester) => {
    const sortedSubjects = [...semester.subjects].sort(
      (a, b) => a.number - b.number,
    );

    let semTotalLessons = 0;
    let semCompletedLessons = 0;
    let semCompletedSubjects = 0;
    let semInProgressSubjects = 0;
    let semDurationSeconds = 0;

    const subjects: SubjectWithProgress[] = sortedSubjects.map((subject) => {
      const progress = getSubjectProgress(subject.id, subject.lessons);
      const status = resolveSubjectStatus(progress);

      if (!firstAvailable) {
        firstAvailable = subject;
      }

      semTotalLessons += progress.total;
      semCompletedLessons += progress.completed;
      semDurationSeconds += subject.lessonsDurationSeconds;
      totalSubjects += 1;

      if (status === "completed") {
        semCompletedSubjects += 1;
        completedSubjects += 1;
      } else if (status === "in_progress") {
        semInProgressSubjects += 1;
        inProgressSubjects += 1;
        if (!firstInProgress) {
          firstInProgress = subject;
        }
      } else {
        notStartedSubjects += 1;
        if (!firstNotStarted) {
          firstNotStarted = subject;
        }
      }

      return {
        subject,
        progress,
        status,
      };
    });

    totalLessons += semTotalLessons;
    completedLessons += semCompletedLessons;
    totalDurationSeconds += semDurationSeconds;

    return {
      semester,
      subjects,
      totalLessons: semTotalLessons,
      completedLessons: semCompletedLessons,
      percentage: calculateProgressPercentage(
        semCompletedLessons,
        semTotalLessons,
      ),
      completedSubjects: semCompletedSubjects,
      inProgressSubjects: semInProgressSubjects,
      totalDurationSeconds: semDurationSeconds,
    };
  });

  return {
    course,
    semesters,
    totalLessons,
    completedLessons,
    percentage: calculateProgressPercentage(completedLessons, totalLessons),
    totalSubjects,
    completedSubjects,
    inProgressSubjects,
    notStartedSubjects,
    totalDurationSeconds,
    nextSubject: firstInProgress ?? firstNotStarted ?? firstAvailable,
  };
};

export const filterCourseProgressSemesters = (
  semesters: readonly SemesterWithProgress[],
  filters: {
    status: ProgressStatusFilter;
    semesterNumber: number | null;
    query: string;
  },
): SemesterWithProgress[] => {
  const normalizedQuery = filters.query
    ? normalizeProgressQuery(filters.query)
    : "";
  const result: SemesterWithProgress[] = [];

  for (const entry of semesters) {
    if (
      filters.semesterNumber !== null &&
      entry.semester.number !== filters.semesterNumber
    ) {
      continue;
    }

    const filteredSubjects: SubjectWithProgress[] = [];
    for (const item of entry.subjects) {
      if (filters.status !== "all" && item.status !== filters.status) {
        continue;
      }
      if (
        normalizedQuery &&
        !normalizeProgressQuery(item.subject.name).includes(normalizedQuery)
      ) {
        continue;
      }
      filteredSubjects.push(item);
    }

    if (filteredSubjects.length > 0) {
      result.push({
        ...entry,
        subjects: filteredSubjects,
      });
    }
  }

  return result;
};
