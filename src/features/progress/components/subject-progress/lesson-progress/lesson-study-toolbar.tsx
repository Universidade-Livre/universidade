"use client";

import LessonProgressBreadcrumb from "@/features/progress/components/subject-progress/lesson-progress/lesson-progress-breadcrumb";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Maximize2, Minimize2, PanelLeft } from "lucide-react";

interface LessonStudyToolbarProps {
  lesson: Lesson;
  isFocusMode: boolean;
  onOpenMobileDrawer: () => void;
  onToggleFocusMode: () => void;
}

export const LessonStudyToolbar = ({
  lesson,
  isFocusMode,
  onOpenMobileDrawer,
  onToggleFocusMode,
}: LessonStudyToolbarProps) => {
  return (
    <div className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-zinc-800 bg-background/95 px-3 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onOpenMobileDrawer}
          aria-label="Abrir navegação do curso"
          className="cursor-pointer text-zinc-300 hover:bg-zinc-800 hover:text-white lg:hidden"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>

        <LessonProgressBreadcrumb lesson={lesson} />
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleFocusMode}
          aria-pressed={isFocusMode}
          className={cn(
            "cursor-pointer gap-1.5 text-xs",
            isFocusMode
              ? "bg-blue-500/15 text-blue-300 hover:bg-blue-500/20"
              : "text-zinc-300 hover:bg-zinc-800 hover:text-white",
          )}
        >
          {isFocusMode ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair do foco</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Modo foco</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default LessonStudyToolbar;
