"use client";

import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
} from "lucide-react";
import Link from "next/link";
import { memo } from "react";

interface LessonActionBarProps {
  currentLesson: Lesson;
  previousLesson: Lesson | null;
  nextLesson: Lesson | null;
  isCompleted: boolean;
  onToggleCompleted: () => void;
}

const getLessonHref = (lesson: Lesson) => routes.lesson(lesson.id);

export const LessonActionBar = memo(({
  currentLesson,
  previousLesson,
  nextLesson,
  isCompleted,
  onToggleCompleted,
}: LessonActionBarProps) => {
  return (
    <div className="space-y-4 border-b border-zinc-800 pb-5">
      <h1 className="text-xl font-semibold leading-snug tracking-tight text-zinc-50 sm:text-2xl">
        {currentLesson.name}
      </h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          size="sm"
          onClick={onToggleCompleted}
          className={cn(
            "cursor-pointer gap-1.5 font-semibold",
            isCompleted
              ? "border border-ubl-green/45 bg-ubl-green/15 text-ubl-green hover:bg-ubl-green/25"
              : "bg-muted-foreground text-zinc-950 hover:bg-muted-foreground/90",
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
                className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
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
                className="border-zinc-800 bg-zinc-900/50 text-zinc-500"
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
                className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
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
                className="border-zinc-800 bg-zinc-900/50 text-zinc-500"
              >
                <span>Próxima aula</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
      </div>
    </div>
  );
});

export default LessonActionBar;
