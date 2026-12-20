"use client";

import useSubjectsGroupedByLessonIds from "@/features/progress/hooks/use-subjects-grouped-by-lesson-ids";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import {
  buildSubjectLessonProgress,
  sortGroupedSubjects,
  UserSubjectLessonProgressOrder,
} from "@/features/progress/lib/progress";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";
import { useCallback, useMemo, useState } from "react";

export { UserSubjectLessonProgressOrder };

const EMPTY_LESSON_IDS: string[] = [];
const EMPTY_COMPLETED_IDS: string[] = [];

export const useUserSubjectLessonProgress = () => {
  const [orderBy, setOrderBy] = useState<UserSubjectLessonProgressOrder>(
    UserSubjectLessonProgressOrder.Progress,
  );

  const {
    isAuthenticated,
    isSessionPending,
    progress,
    subjectEntries: serverSubjectEntries,
    toggleUserLessonProgress,
    isLoading: isProgressLoading,
    isError: isProgressError,
  } = useUserLessonProgress();

  // Only query grouped subjects by lesson IDs for unauthenticated (localStorage) guests.
  const localGroupedQuery = useSubjectsGroupedByLessonIds(
    isAuthenticated ? EMPTY_LESSON_IDS : progress.lessons,
  );

  const subjectEntries = useMemo<UserSubjectProgressEntry[]>(
    () =>
      isAuthenticated
        ? serverSubjectEntries
        : localGroupedQuery.subjectEntries,
    [isAuthenticated, serverSubjectEntries, localGroupedQuery.subjectEntries],
  );

  const isSubjectLoading = isAuthenticated
    ? false
    : localGroupedQuery.isLoading;

  const isSubjectError = isAuthenticated ? false : localGroupedQuery.isError;

  const { subjectLessonProgressMap, lastLessonIdBySubjectId } = useMemo(() => {
    const progressMap = new Map<string, UserSubjectLessonProgress>();
    const lastLessonMap = new Map<string, string>();

    for (const entry of subjectEntries) {
      progressMap.set(
        entry.subject.id,
        buildSubjectLessonProgress(entry.lessonIds, entry.subject.lessons),
      );
      if (entry.lastLessonId) {
        lastLessonMap.set(entry.subject.id, entry.lastLessonId);
      }
    }

    return {
      subjectLessonProgressMap: progressMap,
      lastLessonIdBySubjectId: lastLessonMap,
    };
  }, [subjectEntries]);

  const getSubjectLessonProgress = useCallback<
    (subjectId: string, fallbackTotalLessons?: number) => UserSubjectLessonProgress
  >(
    (subjectId: string, fallbackTotalLessons = 0): UserSubjectLessonProgress => {
      const existing = subjectLessonProgressMap.get(subjectId);
      if (existing && existing.total >= fallbackTotalLessons) {
        return existing;
      }

      const completedIds = existing?.completedIds ?? EMPTY_COMPLETED_IDS;
      const total = Math.max(existing?.total ?? 0, fallbackTotalLessons);
      return buildSubjectLessonProgress(completedIds, total);
    },
    [subjectLessonProgressMap],
  );

  const getSubjectResumeLessonId = useCallback(
    (subject: Pick<Subject, "id" | "firstLessonId">): string | null =>
      lastLessonIdBySubjectId.get(subject.id) ?? subject.firstLessonId,
    [lastLessonIdBySubjectId],
  );

  const subjects = useMemo<Subject[]>(
    () => sortGroupedSubjects(subjectEntries, orderBy),
    [orderBy, subjectEntries],
  );

  return {
    isAuthenticated,
    isSessionPending,
    subjects,
    getSubjectLessonProgress,
    getSubjectResumeLessonId,
    orderBy,
    setOrderBy,
    toggleLessonProgress: toggleUserLessonProgress,
    isLoading: isProgressLoading || isSubjectLoading,
    isError: isProgressError || isSubjectError,
  };
};

export default useUserSubjectLessonProgress;
