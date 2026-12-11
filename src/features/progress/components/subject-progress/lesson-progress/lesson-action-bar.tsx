"use client";

import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { Lesson } from "@/shared/types/course/lesson.interface";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

interface LessonActionBarProps {
  currentLesson: Lesson;
  previousLesson: Lesson | null;
  nextLesson: Lesson | null;
  isCompleted: boolean;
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
  previousLesson,
  nextLesson,
  isCompleted,
}: LessonActionBarProps) => {
  return (
    <div className="space-y-4 border-b border-zinc-800 pb-5">
      <h1 className="text-xl font-semibold leading-snug tracking-tight text-zinc-50 sm:text-2xl">
        {currentLesson.name}
      </h1>

      <div className="flex flex-row justify-between ">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
          {isCompleted && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-ubl-green/40 bg-ubl-green/15 px-2.5 py-1 font-medium text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Concluída</span>
            </span>
          )}
        </div>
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


        </div>
      </div>
    </div>
  );
};

export default LessonActionBar;
