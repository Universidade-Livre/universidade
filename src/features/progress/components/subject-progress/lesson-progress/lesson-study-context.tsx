"use client";

import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import type { Lesson } from "@/shared/types/course/lesson.interface";
import type { Subject } from "@/shared/types/course/subject.interface";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useMemo,
  useState,
} from "react";

interface LessonStudyDataValue {
  subject: Subject;
  orderedLessons: Lesson[];
  currentLesson: Lesson;
  previousLesson: Lesson | null;
  nextLesson: Lesson | null;
  completedLessonIds: ReadonlySet<string>;
  isCurrentCompleted: boolean;
  isLoading: boolean;
}

interface LessonStudyLayoutValue {
  isPlaylistOpen: boolean;
  isFocusMode: boolean;
}

interface LessonStudyActionsValue {
  toggleLessonProgress: (lessonId: string) => void;
  toggleCurrentCompleted: () => void;
  toggleFocusMode: () => void;
  openPlaylist: () => void;
  closePlaylist: () => void;
}

const LessonStudyDataContext = createContext<LessonStudyDataValue | null>(null);
const LessonStudyLayoutContext = createContext<LessonStudyLayoutValue | null>(
  null,
);
const LessonStudyActionsContext = createContext<LessonStudyActionsValue | null>(
  null,
);

interface LessonStudyProviderProps {
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
  children: ReactNode;
}

export function LessonStudyProvider({
  subject,
  lessons,
  currentLesson,
  children,
}: LessonStudyProviderProps) {
  const {
    completedLessonIdSet: completedLessonIds,
    toggleUserLessonProgress,
    isLoading,
  } = useUserLessonProgress();

  const [isPlaylistOpen, setIsPlaylistOpen] = useState(true);
  const [isFocusMode, setIsFocusMode] = useState(false);

  const orderedLessons = useMemo(
    () => [...lessons].sort((a, b) => a.number - b.number),
    [lessons],
  );

  const dataValue = useMemo<LessonStudyDataValue>(() => {
    const currentIndex = orderedLessons.findIndex(
      (item) => item.id === currentLesson.id,
    );
    const previousLesson =
      currentIndex > 0 ? orderedLessons[currentIndex - 1] ?? null : null;
    const nextLesson =
      currentIndex >= 0 && currentIndex < orderedLessons.length - 1
        ? orderedLessons[currentIndex + 1] ?? null
        : null;

    return {
      subject,
      orderedLessons,
      currentLesson,
      previousLesson,
      nextLesson,
      completedLessonIds,
      isCurrentCompleted: completedLessonIds.has(currentLesson.id),
      isLoading,
    };
  }, [subject, orderedLessons, currentLesson, completedLessonIds, isLoading]);

  const layoutValue = useMemo<LessonStudyLayoutValue>(
    () => ({ isPlaylistOpen, isFocusMode }),
    [isPlaylistOpen, isFocusMode],
  );

  const toggleLessonProgress = useCallback(
    (lessonId: string) => {
      void toggleUserLessonProgress(lessonId);
    },
    [toggleUserLessonProgress],
  );

  const toggleCurrentCompleted = useCallback(() => {
    void toggleUserLessonProgress(currentLesson.id);
  }, [currentLesson.id, toggleUserLessonProgress]);

  const toggleFocusMode = useCallback(() => {
    setIsFocusMode((prev) => !prev);
  }, []);

  const openPlaylist = useCallback(() => {
    setIsPlaylistOpen(true);
  }, []);

  const closePlaylist = useCallback(() => {
    setIsPlaylistOpen(false);
  }, []);

  const actionsValue = useMemo<LessonStudyActionsValue>(
    () => ({
      toggleLessonProgress,
      toggleCurrentCompleted,
      toggleFocusMode,
      openPlaylist,
      closePlaylist,
    }),
    [
      toggleLessonProgress,
      toggleCurrentCompleted,
      toggleFocusMode,
      openPlaylist,
      closePlaylist,
    ],
  );

  return (
    <LessonStudyDataContext value={dataValue}>
      <LessonStudyLayoutContext value={layoutValue}>
        <LessonStudyActionsContext value={actionsValue}>
          {children}
        </LessonStudyActionsContext>
      </LessonStudyLayoutContext>
    </LessonStudyDataContext>
  );
}

export function useLessonStudyData(): LessonStudyDataValue {
  const value = use(LessonStudyDataContext);
  if (!value) {
    throw new Error(
      "useLessonStudyData must be used within LessonStudyProvider",
    );
  }
  return value;
}

export function useLessonStudyLayout(): LessonStudyLayoutValue {
  const value = use(LessonStudyLayoutContext);
  if (!value) {
    throw new Error(
      "useLessonStudyLayout must be used within LessonStudyProvider",
    );
  }
  return value;
}

export function useLessonStudyActions(): LessonStudyActionsValue {
  const value = use(LessonStudyActionsContext);
  if (!value) {
    throw new Error(
      "useLessonStudyActions must be used within LessonStudyProvider",
    );
  }
  return value;
}
