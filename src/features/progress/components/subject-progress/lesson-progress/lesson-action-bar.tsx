"use client";

import {
  toggleLessonBookmark,
  useLearningActivity,
} from "@/features/learning/stores/learning-activity-store";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
} from "lucide-react";
import Link from "next/link";

interface LessonActionBarProps {
  currentLesson: Lesson;
  previousLesson: Lesson | null;
  nextLesson: Lesson | null;
  isCompleted: boolean;
  onToggleCompleted: () => void;
}

const getLessonHref = (lesson: Lesson) => routes.lesson(lesson.id);

export const LessonActionBar = ({
  currentLesson,
  previousLesson,
  nextLesson,
  isCompleted,
  onToggleCompleted,
}: LessonActionBarProps) => {
  const { bookmarkedLessonIds } = useLearningActivity();
  const isBookmarked = bookmarkedLessonIds.includes(currentLesson.id);

  return (
    <div className="space-y-4 border-b border-zinc-800/80 pb-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-xs text-zinc-500">
            {`Aula ${String(currentLesson.number).padStart(2, "0")}`}
          </p>
          <h1 className="text-xl font-semibold leading-snug tracking-tight text-zinc-50 sm:text-2xl">
            {currentLesson.name}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => toggleLessonBookmark(currentLesson.id)}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? "Remover aula salva" : "Salvar aula"}
          className={cn(
            "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
            isBookmarked
              ? "border-zinc-600 bg-zinc-800 text-zinc-100"
              : "border-zinc-800 bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
          )}
        >
          <Bookmark
            className={cn("h-3.5 w-3.5", isBookmarked && "fill-current")}
          />
          <span className="hidden sm:inline">
            {isBookmarked ? "Salva" : "Salvar"}
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          size="sm"
          onClick={onToggleCompleted}
          className={cn(
            "cursor-pointer gap-1.5 font-medium",
            isCompleted
              ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
              : "bg-zinc-100 text-zinc-950 hover:bg-white",
          )}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Aula concluída</span>
            </>
          ) : (
            <>
              <Circle className="h-4 w-4" />
              <span>Marcar como concluída</span>
            </>
          )}
        </Button>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          {previousLesson ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:bg-zinc-800 hover:text-white"
            >
              <Link href={getLessonHref(previousLesson)}>
                <ChevronLeft className="h-4 w-4" />
                <span>Aula anterior</span>
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              className="border-zinc-800 bg-zinc-900/40 text-zinc-600"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Aula anterior</span>
            </Button>
          )}

          {nextLesson ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:bg-zinc-800 hover:text-white"
            >
              <Link href={getLessonHref(nextLesson)}>
                <span>Próxima aula</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              className="border-zinc-800 bg-zinc-900/40 text-zinc-600"
            >
              <span>Próxima aula</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonActionBar;
