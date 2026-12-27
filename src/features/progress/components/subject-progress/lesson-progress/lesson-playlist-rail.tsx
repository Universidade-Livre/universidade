"use client";

import LessonPlaylistPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-panel";
import {
  useLessonStudyActions,
  useLessonStudyLayout,
} from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-context";
import { cn } from "@/shared/lib/utils";
import { PanelRightOpen } from "lucide-react";
import { memo } from "react";

export const LessonPlaylistRail = memo(function LessonPlaylistRail() {
  const { isPlaylistOpen, isFocusMode } = useLessonStudyLayout();
  const { openPlaylist } = useLessonStudyActions();
  const showPanel = isPlaylistOpen && !isFocusMode;

  return (
    <aside
      aria-label="Playlist de aulas"
      className={cn(
        "hidden shrink-0 transition-[width] duration-150 ease-out lg:flex lg:flex-col",
        isFocusMode
          ? "w-0 overflow-hidden border-l-0"
          : showPanel
            ? "w-80 border-l border-sidebar-border xl:w-88"
            : "w-11 border-l border-sidebar-border bg-sidebar",
      )}
    >
      {showPanel && (
        <LessonPlaylistPanel
          showDesktopCollapse
          className="h-full w-80 xl:w-88"
        />
      )}
      {!showPanel && !isFocusMode && (
        <div className="flex h-full w-11 flex-col items-center py-3">
          <button
            type="button"
            onClick={openPlaylist}
            aria-label="Mostrar aulas da disciplina"
            title="Mostrar aulas da disciplina"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <PanelRightOpen className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
});

export default LessonPlaylistRail;
