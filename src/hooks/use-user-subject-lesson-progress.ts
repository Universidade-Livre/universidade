"use client";

import useSubjectsGroupedByLessonIds from "@/hooks/use-subjects-grouped-by-lesson-ids";
import useUserLessonProgress from "@/hooks/use-user-lesson-progress";
import { authClient } from "@/lib/auth-client";
import {
  buildSubjectLessonProgress,
  sortGroupedSubjects,
  UserSubjectLessonProgressOrder,
} from "@/lib/progress";
import { trpc } from "@/lib/trpc";
import { Subject } from "@/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/types/user-progress/user-subject-lesson-progress.interface";
import { useCallback, useMemo, useState } from "react";

export { UserSubjectLessonProgressOrder };

export const useUserSubjectLessonProgress = () => {
  const [orderBy, setOrderBy] = useState<UserSubjectLessonProgressOrder>(
    UserSubjectLessonProgressOrder.Progress,
  );
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const isAuthenticated = Boolean(session?.user?.id);

  const {
    progress,
    toggleUserLessonProgress,
    isLoading: isProgressLoading,
    isError: isProgressError,
  } = useUserLessonProgress();

  const serverGroupedQuery = trpc.userLessonProgress.getGroupedSubjects.useQuery(
    undefined,
    { enabled: !isSessionPending && isAuthenticated },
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
