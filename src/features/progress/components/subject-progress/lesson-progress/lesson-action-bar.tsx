"use client";

import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListVideo,
} from "lucide-react";
import Link from "next/link";

interface LessonActionBarProps {
  currentLesson: Lesson;
  totalLessons: number;
  previousLesson: Lesson | null;
  nextLesson: Lesson | null;
  isCompleted: boolean;
  isLoading: boolean;
  onToggleCompleted: () => void;
  onCompleteAndAdvance: () => void;
}

const getLessonHref = (lesson: Lesson) =>
  routes.myCourseLesson(
    lesson.info.course.slug,
    lesson.info.semester.number,
    lesson.info.subject.number,
    lesson.number,
  );

export const LessonActionBar = ({
  currentLesson,
  totalLessons,
  previousLesson,
  nextLesson,
  isCompleted,
  isLoading,
  onToggleCompleted,
  onCompleteAndAdvance,
}: LessonActionBarProps) => {
  return (
    <div className="space-y-4 border-b border-zinc-800 pb-5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-medium tabular-nums">
          <ListVideo className="h-3.5 w-3.5 text-blue-400" />
          <span>{`Aula ${currentLesson.number} de ${totalLessons}`}</span>
        </span>

        {currentLesson.durationSeconds ? (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 tabular-nums text-zinc-300">
            <Clock3 className="h-3.5 w-3.5 text-zinc-400" />
            <span>{formatDuration(currentLesson.durationSeconds)}</span>
          </span>
        ) : null}

        {isCompleted ? (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-ubl-green/40 bg-ubl-green/15 px-2.5 py-1 font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Concluída</span>
          </span>
        ) : null}
      </div>

      <h1 className="text-xl font-semibold leading-snug tracking-tight text-zinc-50 sm:text-2xl">
        {currentLesson.name}
      </h1>

      <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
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

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isLoading}
            onClick={onToggleCompleted}
            className={cn(
              "cursor-pointer",
              isCompleted
                ? "border-ubl-green/50 bg-ubl-green/15 text-emerald-300 hover:bg-ubl-green/25"
                : "border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800",
            )}
          >
            <Check className="h-4 w-4" />
            <span>
              {isCompleted ? "Aula concluída" : "Marcar como concluída"}
            </span>
          </Button>

          {nextLesson ? (
            <Button
              type="button"
              size="sm"
              disabled={isLoading}
              onClick={onCompleteAndAdvance}
              className="cursor-pointer bg-ubl-green font-semibold text-white hover:bg-ubl-green/90"
            >
              <span>
                {isCompleted ? "Avançar para próxima" : "Concluir e avançar"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default LessonActionBar;
