import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";

export enum UserSubjectLessonProgressOrder {
  Progress = "progresso",
  Semester = "etapa",
  Course = "curso",
}

export const toggleLessonIdInList = (
  lessons: readonly string[],
  lessonId: string,
): string[] =>
  lessons.includes(lessonId)
    ? lessons.filter((id) => id !== lessonId)
    : [...lessons, lessonId];

export const calculateProgressPercentage = (
  completed: number,
  total: number,
): number => {
  if (total <= 0) {
    return 0;
  }

  const clampedCompleted = Math.min(Math.max(completed, 0), total);
  return Math.round((clampedCompleted / total) * 100);
};

export const buildSubjectLessonProgress = (
  completedIds: string[],
  totalLessons: number,
): UserSubjectLessonProgress => {
  const safeTotal = Math.max(totalLessons, 0);
  const completed = Math.min(completedIds.length, safeTotal);

  return {
    percentage: calculateProgressPercentage(completed, safeTotal),
    completed,
    completedIds,
    total: safeTotal,
  };
};

export const computeSubjectProgressFromLessons = (
  lessons: Pick<Lesson, "id">[],
  completedLessonIds: ReadonlySet<string>,
): UserSubjectLessonProgress => {
  const completedIds = lessons
    .filter((lesson) => completedLessonIds.has(lesson.id))
    .map((lesson) => lesson.id);

  return buildSubjectLessonProgress(completedIds, lessons.length);
};

export const sortGroupedSubjects = (
  entries: ReadonlyArray<[lessonIds: string[], subject: Subject]>,
  orderBy: UserSubjectLessonProgressOrder,
): Subject[] => {
  return [...entries]
    .sort(([lessonIdsA, subjectA], [lessonIdsB, subjectB]) => {
      switch (orderBy) {
        case UserSubjectLessonProgressOrder.Progress: {
          const ratioA =
            subjectA.lessons > 0 ? lessonIdsA.length / subjectA.lessons : 0;
          const ratioB =
            subjectB.lessons > 0 ? lessonIdsB.length / subjectB.lessons : 0;
          return ratioB - ratioA;
        }
        case UserSubjectLessonProgressOrder.Semester:
          return subjectA.info.semester.number - subjectB.info.semester.number;
        case UserSubjectLessonProgressOrder.Course:
          return subjectA.info.course.name.localeCompare(
            subjectB.info.course.name,
          );
        default:
          return 0;
      }
    })
    .map(([, subject]) => subject);
};
