"use client";

import {
  useLessonStudyActions,
  useLessonStudyData,
} from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-context";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
} from "lucide-react";
import Link from "next/link";
import { memo } from "react";

export const LessonActionBar = memo(function LessonActionBar() {
  const { currentLesson, previousLesson, nextLesson, isCurrentCompleted } =
    useLessonStudyData();
  const { toggleCurrentCompleted } = useLessonStudyActions();

  return (
    <div className="space-y-4 border-b border-border-subtle pb-5">
      <h1 className="text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-2xl">
        {currentLesson.name}
      </h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          size="sm"
          variant={isCurrentCompleted ? "success-subtle" : "default"}
          onClick={toggleCurrentCompleted}
          className={cn(
            !isCurrentCompleted &&
              "bg-muted-foreground font-semibold text-background hover:bg-muted-foreground/90",
          )}
        >
          {isCurrentCompleted ? (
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
            <Button asChild variant="outline" size="sm">
              <Link href={routes.lesson(previousLesson.id)}>
                <ChevronLeft className="h-4 w-4" />
                <span>Aula anterior</span>
              </Link>
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" disabled>
              <ChevronLeft className="h-4 w-4" />
              <span>Aula anterior</span>
            </Button>
          )}

          {nextLesson ? (
            <Button asChild variant="outline" size="sm">
              <Link href={routes.lesson(nextLesson.id)}>
                <span>Próxima aula</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" disabled>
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
