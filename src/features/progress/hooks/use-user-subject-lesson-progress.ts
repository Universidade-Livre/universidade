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
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

export { UserSubjectLessonProgressOrder };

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
    isAuthenticated ? [] : progress.lessons,
  );

  const subjectsGroupedByLessonIds = useMemo(
    () =>
      isAuthenticated
        ? (serverGroupedQuery.data ?? [])
        : localGroupedQuery.subjectsGroupedByLessonIds,
    [
      isAuthenticated,
      serverGroupedQuery.data,
      localGroupedQuery.subjectsGroupedByLessonIds,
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
        subjectsGroupedByLessonIds.map(([lessonIds, subject]) => [
          subject.id,
          buildSubjectLessonProgress(lessonIds, subject.lessons),
        ]),
      ),
    [subjectsGroupedByLessonIds],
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

  const subjects = useMemo<Subject[]>(
    () => sortGroupedSubjects(subjectsGroupedByLessonIds, orderBy),
    [orderBy, subjectsGroupedByLessonIds],
  );

  return {
    subjects,
    getSubjectLessonProgress,
    orderBy,
    setOrderBy,
    toggleLessonProgress: toggleUserLessonProgress,
    isLoading: isProgressLoading || isSubjectLoading,
    isError: isProgressError || isSubjectError,
  };
};

export default useUserSubjectLessonProgress;
