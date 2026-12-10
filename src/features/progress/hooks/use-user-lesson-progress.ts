"use client";

import { toggleLessonIdInList } from "@/features/progress/lib/progress";
import useUserLessonProgressStore from "@/features/progress/stores/user-lesson-progress-store";
import { authClient } from "@/shared/lib/auth-client";
import { useTRPC } from "@/shared/lib/trpc";
import { UserLessonProgress } from "@/shared/types/user-progress/user-lesson-progress.interface";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useShallow } from "zustand/react/shallow";

export const useUserLessonProgress = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data: session, isPending } = authClient.useSession();
  const isAuthenticated: boolean = !!session?.user?.id;
  const hasAttemptedSyncRef = useRef(false);

  const [localProgress, localToggleUserLessonProgress, clearLocalProgress] =
    useUserLessonProgressStore(
      useShallow((state) => [
        state.progress,
        state.toggleUserLessonProgress,
        state.clearProgress,
      ]),
    );

  const { data: serverProgress, isLoading, isError } = useQuery(
    trpc.userLessonProgress.get.queryOptions(undefined, {
      enabled: !isPending && isAuthenticated,
    }),
  );

  const syncLessonsMutation = useMutation(
    trpc.userLessonProgress.syncLessons.mutationOptions({
      onSuccess: () => {
        clearLocalProgress();
        void queryClient.invalidateQueries(
          trpc.userLessonProgress.get.queryFilter(),
        );
        void queryClient.invalidateQueries(
          trpc.userLessonProgress.getGroupedSubjects.queryFilter(),
        );
      },
    }),
  );

  useEffect(() => {
    if (!isAuthenticated) {
      hasAttemptedSyncRef.current = false;
      return;
    }

    if (
      !isPending &&
      localProgress.lessons.length > 0 &&
      !hasAttemptedSyncRef.current &&
      !syncLessonsMutation.isPending
    ) {
      hasAttemptedSyncRef.current = true;
      syncLessonsMutation.mutate(
        { lessonIds: localProgress.lessons },
        {
          onError: () => {
            hasAttemptedSyncRef.current = false;
          },
        },
      );
    }
  }, [isAuthenticated, isPending, localProgress.lessons, syncLessonsMutation]);

  const serverToggleUserLessonProgress = useMutation(
    trpc.userLessonProgress.toggleLessonProgress.mutationOptions({
      onMutate: async ({ lessonId }) => {
        await queryClient.cancelQueries(
          trpc.userLessonProgress.get.queryFilter(),
        );
        const queryKey = trpc.userLessonProgress.get.queryKey();
        const previousData =
          queryClient.getQueryData<UserLessonProgress>(queryKey);

        queryClient.setQueryData<UserLessonProgress>(queryKey, (currentData) => {
          const progress: UserLessonProgress = currentData ??
            previousData ?? { lessons: [] };
          return {
            lessons: toggleLessonIdInList(progress.lessons, lessonId),
          };
        });

        return { previousData };
      },
      onError: (_error, _variables, context) => {
        queryClient.setQueryData(
          trpc.userLessonProgress.get.queryKey(),
          context?.previousData,
        );
      },
      onSettled: () => {
        void queryClient.invalidateQueries(
          trpc.userLessonProgress.get.queryFilter(),
        );
        void queryClient.invalidateQueries(
          trpc.userLessonProgress.getGroupedSubjects.queryFilter(),
        );
      },
    }),
  );

  return {
    isAuthenticated,
    isSessionPending: isPending,
    progress: isAuthenticated
      ? (serverProgress ?? { lessons: [] })
      : localProgress,
    toggleUserLessonProgress: async (lessonId: string) =>
      isAuthenticated
        ? await serverToggleUserLessonProgress.mutateAsync({ lessonId })
        : localToggleUserLessonProgress(lessonId),
    isLoading:
      isPending ||
      (isAuthenticated && (isLoading || syncLessonsMutation.isPending)),
    isError: isAuthenticated && isError,
  };
};

export default useUserLessonProgress;
