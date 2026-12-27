"use client";

import { toggleLessonIdInList } from "@/features/progress/lib/progress";
import useUserLessonProgressStore from "@/features/progress/stores/user-lesson-progress-store";
import { authClient } from "@/shared/lib/auth-client";
import { useTRPC } from "@/shared/lib/trpc";
import { UserLessonProgress } from "@/shared/types/user-progress/user-lesson-progress.interface";
import { UserProgressSnapshot } from "@/shared/types/user-progress/user-progress-snapshot.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

const EMPTY_SNAPSHOT: UserProgressSnapshot = {
  lessons: [],
  subjectEntries: [],
};

const EMPTY_ENTRIES: UserSubjectProgressEntry[] = [];

// Module-level client-only guards prevent duplicate syncLessons calls and stale cross-account writes.
const inFlightSyncUsers = new Set<string>();
const completedSyncUsers = new Set<string>();
let activeClientUserId: string | null = null;

const applyOptimisticToggle = (
  snapshot: UserProgressSnapshot,
  lessonId: string,
): UserProgressSnapshot => {
  const nextLessons = toggleLessonIdInList(snapshot.lessons, lessonId);
  const wasCompleted = snapshot.lessons.includes(lessonId);

  const nextEntries = snapshot.subjectEntries.flatMap((entry) => {
    const hasLesson = entry.lessonIds.includes(lessonId);
    if (wasCompleted && hasLesson) {
      const filtered = entry.lessonIds.filter((id) => id !== lessonId);
      if (filtered.length === 0) {
        return [];
      }
      return [
        {
          ...entry,
          lessonIds: filtered,
          lastLessonId:
            entry.lastLessonId === lessonId
              ? (filtered[filtered.length - 1] ?? null)
              : entry.lastLessonId,
        },
      ];
    }

    return [entry];
  });

  return {
    lessons: nextLessons,
    subjectEntries: nextEntries,
  };
};

export const useUserLessonProgress = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data: session, isPending } = authClient.useSession();
  const currentUserId = session?.user?.id ?? null;
  const isAuthenticated = Boolean(currentUserId);

  useEffect(() => {
    activeClientUserId = currentUserId;
  }, [currentUserId]);

  const [localProgress, localToggleUserLessonProgress, clearLocalProgress] =
    useUserLessonProgressStore(
      useShallow((state) => [
        state.progress,
        state.toggleUserLessonProgress,
        state.clearProgress,
      ]),
    );

  // Single unified progress query shared across the entire application.
  const { data: serverSnapshot, isLoading, isError } = useQuery(
    trpc.userLessonProgress.getSnapshot.queryOptions(undefined, {
      enabled: !isPending && isAuthenticated,
    }),
  );

  const {
    mutate: syncLessons,
    isPending: isSyncPending,
  } = useMutation(
    trpc.userLessonProgress.syncLessons.mutationOptions({
      onMutate: () => ({ userId: activeClientUserId }),
      onSuccess: (_data, _variables, context) => {
        const userId = context?.userId;
        if (userId) {
          inFlightSyncUsers.delete(userId);
          completedSyncUsers.add(userId);
        }
        if (userId && activeClientUserId !== userId) {
          return;
        }
        clearLocalProgress();
        void queryClient.invalidateQueries(
          trpc.userLessonProgress.getSnapshot.queryFilter(),
        );
      },
      onError: (_err, _variables, context) => {
        const userId = context?.userId;
        if (userId) {
          inFlightSyncUsers.delete(userId);
        }
      },
    }),
  );

  useEffect(() => {
    if (!currentUserId) {
      completedSyncUsers.clear();
      return;
    }

    if (
      !isPending &&
      localProgress.lessons.length > 0 &&
      !inFlightSyncUsers.has(currentUserId) &&
      !completedSyncUsers.has(currentUserId) &&
      !isSyncPending
    ) {
      inFlightSyncUsers.add(currentUserId);
      syncLessons({ lessonIds: localProgress.lessons });
    }
  }, [
    currentUserId,
    isPending,
    isSyncPending,
    localProgress.lessons,
    syncLessons,
  ]);

  const { mutateAsync: mutateToggleLessonProgress } = useMutation(
    trpc.userLessonProgress.toggleLessonProgress.mutationOptions({
      onMutate: async ({ lessonId }) => {
        const initiatedByUserId = activeClientUserId;
        await queryClient.cancelQueries(
          trpc.userLessonProgress.getSnapshot.queryFilter(),
        );
        const queryKey = trpc.userLessonProgress.getSnapshot.queryKey();
        const previousSnapshot =
          queryClient.getQueryData<UserProgressSnapshot>(queryKey);

        queryClient.setQueryData<UserProgressSnapshot>(queryKey, (current) =>
          applyOptimisticToggle(
            current ?? previousSnapshot ?? EMPTY_SNAPSHOT,
            lessonId,
          ),
        );

        return { previousSnapshot, userId: initiatedByUserId };
      },
      onError: (_error, _variables, context) => {
        if (context?.userId !== activeClientUserId) {
          return;
        }
        queryClient.setQueryData(
          trpc.userLessonProgress.getSnapshot.queryKey(),
          context?.previousSnapshot,
        );
      },
      onSuccess: (result, _variables, context) => {
        // Ignore stale mutation responses that complete after logout/account switch.
        if (context?.userId !== activeClientUserId) {
          return;
        }

        const queryKey = trpc.userLessonProgress.getSnapshot.queryKey();
        let needsSubjectHydration = false;

        queryClient.setQueryData<UserProgressSnapshot>(queryKey, (current) => {
          const snapshot = current ?? EMPTY_SNAPSHOT;
          const nextLessons = result.completed
            ? snapshot.lessons.includes(result.lessonId)
              ? snapshot.lessons
              : [...snapshot.lessons, result.lessonId]
            : snapshot.lessons.filter((id) => id !== result.lessonId);

          const existingIndex = snapshot.subjectEntries.findIndex(
            (entry) => entry.subject.id === result.subjectId,
          );

          if (result.completedCount === 0) {
            return {
              lessons: nextLessons,
              subjectEntries: snapshot.subjectEntries.filter(
                (entry) => entry.subject.id !== result.subjectId,
              ),
            };
          }

          if (existingIndex === -1) {
            // First completed lesson in a brand-new subject: fetch once to hydrate Subject metadata.
            needsSubjectHydration = true;
            return {
              lessons: nextLessons,
              subjectEntries: snapshot.subjectEntries,
            };
          }

          const existingEntry = snapshot.subjectEntries[existingIndex]!;
          const updatedLessonIds = result.completed
            ? existingEntry.lessonIds.includes(result.lessonId)
              ? existingEntry.lessonIds
              : [...existingEntry.lessonIds, result.lessonId]
            : existingEntry.lessonIds.filter((id) => id !== result.lessonId);

          const updatedEntry: UserSubjectProgressEntry = {
            ...existingEntry,
            lessonIds: updatedLessonIds,
            lastLessonId: result.lastLessonId,
          };

          const remainingEntries = snapshot.subjectEntries.filter(
            (entry) => entry.subject.id !== result.subjectId,
          );

          return {
            lessons: nextLessons,
            subjectEntries: [updatedEntry, ...remainingEntries],
          };
        });

        if (needsSubjectHydration) {
          void queryClient.invalidateQueries(
            trpc.userLessonProgress.getSnapshot.queryFilter(),
          );
        }
      },
    }),
  );

  const toggleUserLessonProgress = useCallback(
    async (lessonId: string) => {
      if (isAuthenticated) {
        await mutateToggleLessonProgress({ lessonId });
        return;
      }

      localToggleUserLessonProgress(lessonId);
    },
    [
      isAuthenticated,
      localToggleUserLessonProgress,
      mutateToggleLessonProgress,
    ],
  );

  const progress = useMemo<UserLessonProgress>(
    () =>
      isAuthenticated
        ? { lessons: serverSnapshot?.lessons ?? EMPTY_SNAPSHOT.lessons }
        : localProgress,
    [isAuthenticated, localProgress, serverSnapshot?.lessons],
  );

  const completedLessonIdSet = useMemo<ReadonlySet<string>>(
    () => new Set(progress.lessons),
    [progress.lessons],
  );

  return {
    isAuthenticated,
    isSessionPending: isPending,
    progress,
    completedLessonIdSet,
    subjectEntries: isAuthenticated
      ? (serverSnapshot?.subjectEntries ?? EMPTY_ENTRIES)
      : EMPTY_ENTRIES,
    toggleUserLessonProgress,
    isLoading: isPending || (isAuthenticated && (isLoading || isSyncPending)),
    isError: isAuthenticated && isError,
  };
};

export default useUserLessonProgress;
