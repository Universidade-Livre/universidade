"use client";

import { toggleLessonIdInList } from "@/features/progress/lib/progress";
import {
  UserLessonProgress,
  userLessonProgressSchema,
} from "@/shared/schemas/user-lesson-progress.schema";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

interface UserLessonProgressStore {
  progress: UserLessonProgress;
  toggleUserLessonProgress: (lessonId: string) => void;
  clearProgress: () => void;
}

export const useUserLessonProgressStore = create<UserLessonProgressStore>()(
  persist(
    immer((set) => ({
      progress: { lessons: [] },
      toggleUserLessonProgress: (lessonId) => {
        set((state) => {
          state.progress.lessons = toggleLessonIdInList(
            state.progress.lessons,
            lessonId,
          );
        });
      },
      clearProgress: () => {
        set((state) => {
          state.progress = { lessons: [] };
        });
      },
    })),
    {
      name: "user-progress",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ progress: state.progress }),
      onRehydrateStorage: () => (state, error) => {
        if (error || !state) {
          return;
        }

        const progress = userLessonProgressSchema.safeParse(state.progress);
        if (!progress.success) {
          console.error("O progresso salvo no Local Storage está corrompido ou em formato inválido.");
          state.progress = { lessons: [] };
          return;
        }

        state.progress = progress.data;
      },
    },
  ),
);

export default useUserLessonProgressStore;
