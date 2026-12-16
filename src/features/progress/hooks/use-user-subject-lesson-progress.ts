"use client";

import useSubjectsGroupedByLessonIds from "@/features/progress/hooks/use-subjects-grouped-by-lesson-ids";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import {
  buildSubjectLessonProgress,
  sortGroupedSubjects,
  UserSubjectLessonProgressOrder,
} from "@/features/progress/lib/progress";
import { useTRPC } from "@/shared/lib/trpc";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

export { UserSubjectLessonProgressOrder };

const EMPTY_LESSON_IDS: string[] = [];
const EMPTY_ENTRIES: UserSubjectProgressEntry[] = [];

export const useUserSubjectLessonProgress = () => {
  const trpc = useTRPC();
  const [orderBy, setOrderBy] = useState<UserSubjectLessonProgressOrder>(
    UserSubjectLessonProgressOrder.Progress,
  );

  const {
    isAuthenticated,
    isSessionPending,
    progress,
    toggleUserLessonProgress,
    isLoading: isProgressLoading,
    isError: isProgressError,
  } = useUserLessonProgress();

  const serverGroupedQuery = useQuery(
    trpc.userLessonProgress.getGroupedSubjects.queryOptions(undefined, {
      enabled: !isSessionPending && isAuthenticated,
    }),
  );

  const localGroupedQuery = useSubjectsGroupedByLessonIds(
    isAuthenticated ? EMPTY_LESSON_IDS : progress.lessons,
  );

  const subjectEntries = useMemo<UserSubjectProgressEntry[]>(
    () =>
      isAuthenticated
        ? (serverGroupedQuery.data ?? EMPTY_ENTRIES)
        : localGroupedQuery.subjectEntries,
    [
      isAuthenticated,
      serverGroupedQuery.data,
      localGroupedQuery.subjectEntries,
    ],
  );

  const isSubjectLoading = isAuthenticated
    ? serverGroupedQuery.isLoading
    : localGroupedQuery.isLoading;

  const isSubjectError = isAuthenticated
    ? serverGroupedQuery.isError
    : localGroupedQuery.isError;

  const subjectLessonProgressMap = useMemo<Map<string, UserSubjectLessonProgress>>(
    () =>
      new Map<string, UserSubjectLessonProgress>(
        subjectEntries.map((entry) => [
          entry.subject.id,
          buildSubjectLessonProgress(entry.lessonIds, entry.subject.lessons),
        ]),
      ),
    [subjectEntries],
  );

  const lastLessonIdBySubjectId = useMemo<Map<string, string>>(
    () =>
      new Map<string, string>(
        subjectEntries.flatMap((entry) =>
          entry.lastLessonId ? [[entry.subject.id, entry.lastLessonId]] : [],
        ),
      ),
    [subjectEntries],
  );

  const getSubjectLessonProgress = useCallback<
    (subjectId: string, fallbackTotalLessons?: number) => UserSubjectLessonProgress
  >(
    (subjectId: string, fallbackTotalLessons = 0): UserSubjectLessonProgress => {
      const existing = subjectLessonProgressMap.get(subjectId);
      const completedIds = existing?.completedIds ?? [];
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
