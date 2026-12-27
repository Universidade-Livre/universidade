"use client";

import { getSubjectProgressStatus } from "@/features/courses/lib/subject-catalog";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { Badge } from "@/shared/components/ui/badge";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Surface } from "@/shared/components/ui/surface";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { Lesson } from "@/shared/types/course/lesson.interface";
import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface SubjectDetailLessonsListProps {
  lessons: Lesson[];
}

export const SubjectDetailLessonsList = ({
  lessons,
}: SubjectDetailLessonsListProps) => {
  const { completedLessonIdSet: completedLessonIds } = useUserLessonProgress();

  const { status, nextLesson } = useMemo(() => {
    const subjectProgress = computeSubjectProgressFromLessons(
      lessons,
      completedLessonIds,
    );
    const computedStatus = getSubjectProgressStatus(
      subjectProgress.completed,
      subjectProgress.total,
    );
    const firstLesson = lessons[0] ?? null;
    const computedNextLesson =
      lessons.find((lesson) => !completedLessonIds.has(lesson.id)) ??
      firstLesson;

    return {
      status: computedStatus,
      nextLesson: computedNextLesson,
    };
  }, [lessons, completedLessonIds]);

  return (
    <section
      aria-labelledby="lista-de-aulas"
      className="space-y-4 lg:col-span-8"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="lista-de-aulas"
          className="text-xl font-semibold tracking-tight text-foreground"
        >
          Conteúdo das aulas
        </h2>
        <span className="text-xs tabular-nums text-muted-foreground">
          {`${lessons.length} ${lessons.length === 1 ? "aula" : "aulas"}`}
        </span>
      </div>

      {lessons.length === 0 ? (
        <EmptyState
          icon={<PlayCircle />}
          title="Nenhuma aula cadastrada ainda"
          description="Este curso ainda não possui aulas vinculadas no banco de dados."
        />
      ) : (
        <Surface elevation="card" border="subtle" radius="xl" padding="sm">
          <ol className="divide-y divide-border-subtle">
            {lessons.map((lesson) => {
              const isCompleted = completedLessonIds.has(lesson.id);
              const isNextRecommended =
                status === "in_progress" && nextLesson?.id === lesson.id;

              return (
                <li key={lesson.id}>
                  <Link
                    href={routes.lesson(lesson.id)}
                    prefetch={false}
                    className={cn(
                      "group flex items-center gap-3.5 rounded-md px-3 py-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isNextRecommended && "bg-muted",
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                      {isCompleted ? (
                        <CheckCircle2
                          aria-label="Aula concluída"
                          className="h-4 w-4 text-ubl-green"
                        />
                      ) : isNextRecommended ? (
                        <PlayCircle
                          aria-label="Próxima aula"
                          className="h-4 w-4 text-ubl-blue-text"
                        />
                      ) : (
                        <Circle
                          aria-hidden="true"
                          className="h-4 w-4 text-muted-foreground/60 transition-colors group-hover:text-foreground"
                        />
                      )}
                    </span>

                    <span className="w-7 shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                      {String(lesson.number).padStart(2, "0")}
                    </span>

                    <span
                      className={cn(
                        "min-w-0 flex-1 text-sm leading-snug transition-colors",
                        isCompleted
                          ? "text-muted-foreground group-hover:text-foreground"
                          : "font-medium text-foreground",
                      )}
                    >
                      {lesson.name}
                    </span>

                    {isNextRecommended && (
                      <Badge variant="info" className="hidden sm:inline-flex">
                        Próxima
                      </Badge>
                    )}

                    {lesson.durationSeconds !== null &&
                      lesson.durationSeconds > 0 && (
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {formatDuration(lesson.durationSeconds)}
                        </span>
                      )}
                  </Link>
                </li>
              );
            })}
          </ol>
        </Surface>
      )}
    </section>
  );
};
