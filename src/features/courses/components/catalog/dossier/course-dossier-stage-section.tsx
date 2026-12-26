"use client";

import { SemesterSummary } from "@/features/courses/lib/catalog";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import {
  BookOpen,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock,
  Play,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import { memo } from "react";

const formatPrerequisites = (
  prerequisites: ReadonlyArray<{ id: string; name: string }>,
): string => {
  const preview = prerequisites.slice(0, 2).map((item) => item.name);
  const remaining = prerequisites.length - preview.length;
  return remaining > 0
    ? `${preview.join(", ")} +${remaining}`
    : preview.join(", ");
};

interface CourseDossierStageSectionProps {
  courseSlug: string;
  semesterSummary: SemesterSummary;
  showExpandToggle: boolean;
  totalSemesters: number;
  showAllStages: boolean;
  singleCourseMode: boolean;
  onToggleShowAll: () => void;
}

export const CourseDossierStageSection = memo(
  ({
    courseSlug,
    semesterSummary,
    showExpandToggle,
    totalSemesters,
    showAllStages,
    singleCourseMode,
    onToggleShowAll,
  }: CourseDossierStageSectionProps) => {
    const { semester } = semesterSummary;

    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {`Etapa ${semester.number}`}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums text-muted-foreground sm:text-sm">
              <span>{`${semesterSummary.subjectsCount} disciplinas`}</span>
              <span>{`${semesterSummary.lessonsCount} aulas`}</span>
              {semesterSummary.totalDurationSeconds > 0 ? (
                <span>
                  {formatDuration(semesterSummary.totalDurationSeconds)}
                </span>
              ) : null}
              {semesterSummary.booksCount > 0 ? (
                <span>
                  {`${semesterSummary.booksCount} ${
                    semesterSummary.booksCount === 1
                      ? "livro indicado"
                      : "livros indicados"
                  }`}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {showExpandToggle && totalSemesters > 1 ? (
              <button
                type="button"
                onClick={onToggleShowAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                {showAllStages ? (
                  <>
                    <ChevronsDownUp className="h-3.5 w-3.5" />
                    <span>Mostrar uma etapa</span>
                  </>
                ) : (
                  <>
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                    <span>{`Expandir todas (${totalSemesters})`}</span>
                  </>
                )}
              </button>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {semester.subjects.map((subject) => (
            <div
              key={subject.id}
              className="flex flex-col justify-between gap-4 rounded-xl bg-muted p-4 transition-colors hover:bg-secondary"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md bg-background px-1.5 text-xs font-semibold tabular-nums text-foreground">
                    {String(subject.number).padStart(2, "0")}
                  </span>
                  <h4 className="text-base font-medium leading-snug text-foreground">
                    <Link
                      href={routes.subject(subject.slug)}
                      prefetch={false}
                      className="transition-colors hover:text-ubl-blue-text focus-visible:outline-none focus-visible:underline"
                    >
                      {subject.name}
                    </Link>
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs tabular-nums text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>{`${subject.lessons} aulas`}</span>
                  </span>
                  {subject.lessonsDurationSeconds > 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        {formatDuration(subject.lessonsDurationSeconds)}
                      </span>
                    </span>
                  ) : null}
                  {subject.books.length > 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>
                        {`${subject.books.length} ${
                          subject.books.length === 1 ? "livro" : "livros"
                        }`}
                      </span>
                    </span>
                  ) : null}
                </div>

                {subject.prerequisites.length > 0 ? (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    <span className="text-foreground/75">Pré-requisitos: </span>
                    <span>{formatPrerequisites(subject.prerequisites)}</span>
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                <Link
                  href={
                    subject.firstLessonId
                      ? routes.lesson(subject.firstLessonId)
                      : routes.subject(subject.slug)
                  }
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 rounded-md bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                >
                  <Play className="h-3 w-3" />
                  <span>Assistir aulas</span>
                </Link>

                <div className="flex items-center gap-3">
                  <Link
                    href={routes.subject(subject.slug)}
                    prefetch={false}
                    className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Ver detalhes
                  </Link>

                  {!singleCourseMode ? (
                    <Link
                      href={routes.curriculum(courseSlug)}
                      prefetch={false}
                      className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                      Ver na grade
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  },
);
