"use client";

import type { CourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import type { CourseProgressSummary } from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { CheckCircle2, Clock, PanelLeftOpen, Play, PlayCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo, useCallback } from "react";

interface CourseDashboardHeaderProps {
  courseName: string;
  summary: CourseProgressSummary;
  getSubjectResumeLessonId: (subject: {
    id: string;
    firstLessonId: string | null;
  }) => string | null;
  theme: CourseVisualTheme;
}

const CourseHeaderMetrics = memo(
  ({ summary }: { summary: CourseProgressSummary }) => (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground sm:text-sm">
      <span className="inline-flex items-center gap-1.5">
        <PlayCircle className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-medium tabular-nums text-foreground">
          {`${summary.completedLessons}/${summary.totalLessons}`}
        </span>
        <span>aulas</span>
      </span>

      <span className="inline-flex items-center gap-1.5">
        <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-medium tabular-nums text-foreground">
          {`${summary.completedSubjects}/${summary.totalSubjects}`}
        </span>
        <span>disciplinas</span>
      </span>

      {summary.totalDurationSeconds > 0 && (
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          <span>{formatDuration(summary.totalDurationSeconds)}</span>
        </span>
      )}
    </div>
  ),
);

const CourseHeaderProgressAction = memo(
  ({
    summary,
    resumeLessonId,
    theme,
  }: {
    summary: CourseProgressSummary;
    resumeLessonId: string | null;
    theme: CourseVisualTheme;
  }) => {
    const primaryActionLabel =
      summary.inProgressSubjects > 0
        ? "Continuar estudos"
        : summary.completedSubjects === summary.totalSubjects &&
          summary.totalSubjects > 0
          ? "Revisar curso"
          : "Começar estudos";

    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex min-w-44 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="text-muted-foreground">Progresso no curso</span>
            <span className="font-semibold tabular-nums text-foreground">
              {`${summary.percentage}%`}
            </span>
          </div>
          <Progress value={summary.percentage} className="h-1.5 bg-secondary" />
        </div>

        {summary.nextSubject && (
          <Button
            asChild
            variant={theme.buttonVariant}
            className="h-10 shrink-0"
          >
            <Link
              href={
                resumeLessonId
                  ? routes.lesson(resumeLessonId)
                  : routes.subject(summary.nextSubject.slug)
              }
              prefetch={false}
              className="flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              <span>{primaryActionLabel}</span>
            </Link>
          </Button>
        )}
      </div>
    );
  },
);

export const CourseDashboardHeader = memo(
  ({
    courseName,
    summary,
    getSubjectResumeLessonId,
    theme,
  }: CourseDashboardHeaderProps) => {
    const { setMobileDrawerOpen } = useCourseWorkspaceActions();

    const resumeLessonId = summary.nextSubject
      ? getSubjectResumeLessonId(summary.nextSubject)
      : null;

    const handleOpenDrawer = useCallback(() => {
      setMobileDrawerOpen(true);
    }, [setMobileDrawerOpen]);

    return (
      <header className="relative overflow-hidden bg-card px-5 pt-6 pb-5 sm:px-8 sm:pt-10 sm:pb-6">
        <Image
          src={theme.image}
          alt={`Capa do curso ${courseName}`}
          preload
          fill
          sizes="100vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/88 to-background/60" />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 lg:hidden">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenDrawer}
                className="bg-card"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" />
                <span>Menu do curso</span>
              </Button>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {courseName}
            </h1>

            <CourseHeaderMetrics summary={summary} />
          </div>

          <CourseHeaderProgressAction
            summary={summary}
            resumeLessonId={resumeLessonId}
            theme={theme}
          />
        </div>
      </header>
    );
  },
);
