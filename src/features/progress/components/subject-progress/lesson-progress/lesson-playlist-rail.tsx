"use client";

import LessonPlaylistPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-panel";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { PanelRightOpen } from "lucide-react";

import { memo } from "react";

interface LessonPlaylistRailProps {
  currentLesson: Lesson;
  lessons: Lesson[];
  completedLessonIds: ReadonlySet<string>;
  isLoading: boolean;
  isOpen: boolean;
  isFocusMode: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggleLessonProgress: (lessonId: string) => void;
}

export const LessonPlaylistRail = memo(({
  currentLesson,
  lessons,
  completedLessonIds,
  isLoading,
  isOpen,
  isFocusMode,
  onOpen,
  onClose,
  onToggleLessonProgress,
}: LessonPlaylistRailProps) => {
  const showPanel = isOpen && !isFocusMode;

  return (
    <aside
      aria-label="Playlist de aulas"
      className={cn(
        "hidden shrink-0 transition-[width] duration-150 ease-out lg:flex lg:flex-col",
        isFocusMode
          ? "w-0 overflow-hidden border-l-0"
          : showPanel
            ? "w-80 border-l border-zinc-800 xl:w-88"
            : "w-11 border-l border-zinc-800 bg-sidebar",
      )}
    >
      {showPanel && (
        <LessonPlaylistPanel
          currentLesson={currentLesson}
          lessons={lessons}
          completedLessonIds={completedLessonIds}
          isLoading={isLoading}
          onToggleLessonProgress={onToggleLessonProgress}
          onCollapseDesktop={onClose}
          className="h-full w-80 xl:w-88"
        />
      )}
      {!showPanel && !isFocusMode && (
        <div className="flex h-full w-11 flex-col items-center py-3">
          <button
            type="button"
            onClick={onOpen}
            aria-label="Mostrar aulas da disciplina"
            title="Mostrar aulas da disciplina"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <PanelRightOpen className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
});

export default LessonPlaylistRail;
