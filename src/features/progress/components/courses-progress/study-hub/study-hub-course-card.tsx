"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import type { CourseSummary } from "@/features/courses/lib/catalog";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { Course } from "@/shared/types/course/course.interface";
import {
  ArrowRight,
  Binary,
  BookOpen,
  Calculator,
  Clock3,
  GitBranch,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { memo, type ReactNode } from "react";

const COURSE_ICONS: Readonly<Record<string, ReactNode>> = {
  "ciencia-da-computacao": <Binary className="h-6 w-6" />,
  matematica: <Calculator className="h-6 w-6" />,
};
const DEFAULT_COURSE_ICON = <BookOpen className="h-6 w-6" />;

interface StudyHubCourseCardProps {
  course: Course;
  summary: CourseSummary;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
}

export const StudyHubCourseCard = memo(
  ({
    course,
    summary,
    completedLessons,
    totalLessons,
    percentage,
  }: StudyHubCourseCardProps) => {
    const theme = getCourseVisualTheme(course.slug);
    const hasStarted = completedLessons > 0;

    return (
      <article className="flex flex-col justify-between gap-6 rounded-2xl border border-border-subtle bg-card p-6 transition-colors hover:border-border-strong">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-background",
                  theme.accentText,
                )}
              >
                {COURSE_ICONS[course.slug] ?? DEFAULT_COURSE_ICON}
              </div>
              <div className="min-w-0">
                <h3 className="text-xl font-semibold tracking-tight text-foreground">
                  {course.name}
                </h3>
                <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                  {`${summary.semestersCount} etapas · ${summary.subjectsCount} disciplinas · ${summary.lessonsCount} aulas`}
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">
            {theme.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" />
              <span className="tabular-nums text-foreground/90">
                {formatDuration(summary.totalDurationSeconds)}
              </span>
              <span>em vídeo</span>
            </span>
            {summary.booksCount > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                <span className="tabular-nums text-foreground/90">
                  {summary.booksCount}
                </span>
                <span>
                  {summary.booksCount === 1
                    ? "livro indicado"
                    : "livros indicados"}
                </span>
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-4 border-t border-border-subtle pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="text-muted-foreground">
                {hasStarted
                  ? `${completedLessons} de ${totalLessons} aulas concluídas`
                  : "Nenhuma aula concluída ainda"}
              </span>
              <span className="font-medium text-foreground">
                {`${percentage}%`}
              </span>
            </div>
            <Progress value={percentage} className="h-1.5 bg-secondary" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={routes.curriculum(course.slug)}
              prefetch={false}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <GitBranch
                aria-hidden="true"
                className={cn("h-3.5 w-3.5", theme.accentText)}
              />
              <span>Ver grade e pré-requisitos</span>
            </Link>

            <Button asChild size="sm" variant={theme.buttonVariant}>
              <Link href={routes.myCourse(course.slug)} prefetch={false}>
                <span>{hasStarted ? "Continuar trilha" : "Acessar trilha"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </article>
    );
  },
);
