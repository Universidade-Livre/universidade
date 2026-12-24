"use client";

import type { CourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { buildCourseProgressSummary } from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { Course } from "@/shared/types/course/course.interface";
import { CheckCircle2, Clock, PanelLeftOpen, Play, PlayCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo, useCallback, useMemo } from "react";

interface CourseDashboardHeaderProps {
  course: Course;
  theme: CourseVisualTheme;
}

const CourseHeaderMetrics = memo(({ course }: { course: Course }) => {
  const { getSubjectLessonProgress } = useUserSubjectLessonProgress();
  const summary = useMemo(
    () => buildCourseProgressSummary(course, getSubjectLessonProgress),
    [course, getSubjectLessonProgress],
  );

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-300 sm:text-sm">
      <span className="inline-flex items-center gap-1.5">
        <PlayCircle className="h-3.5 w-3.5 text-zinc-400" />
        <span className="font-mono text-zinc-100">
          {`${summary.completedLessons}/${summary.totalLessons}`}
        </span>
        <span>aulas</span>
      </span>

      <span className="inline-flex items-center gap-1.5">
        <CheckCircle2 className="h-3.5 w-3.5 text-zinc-400" />
        <span className="font-mono text-zinc-100">
          {`${summary.completedSubjects}/${summary.totalSubjects}`}
        </span>
        <span>disciplinas</span>
      </span>

      {summary.totalDurationSeconds > 0 ? (
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-zinc-400" />
          <span>{formatDuration(summary.totalDurationSeconds)}</span>
        </span>
      ) : null}
    </div>
  );
});

const CourseHeaderProgressAction = memo(
  ({ course, theme }: { course: Course; theme: CourseVisualTheme }) => {
    const { getSubjectLessonProgress, getSubjectResumeLessonId } =
      useUserSubjectLessonProgress();
    const summary = useMemo(
      () => buildCourseProgressSummary(course, getSubjectLessonProgress),
      [course, getSubjectLessonProgress],
    );

    const resumeLessonId = summary.nextSubject
      ? getSubjectResumeLessonId(summary.nextSubject)
      : null;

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
            <span className="text-zinc-300">Progresso no curso</span>
            <span className="font-mono font-semibold text-white">
              {`${summary.percentage}%`}
            </span>
          </div>
          <Progress value={summary.percentage} className="h-2 bg-zinc-800/90" />
        </div>

        {summary.nextSubject ? (
          <Button
            asChild
            className={cn("h-10 shrink-0 font-medium", theme.buttonPrimary)}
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
        ) : null}
      </div>
    );
  },
);

export const CourseDashboardHeader = memo(
  ({ course, theme }: CourseDashboardHeaderProps) => {
    const { setMobileDrawerOpen } = useCourseWorkspaceActions();
    const handleOpenDrawer = useCallback(() => {
      setMobileDrawerOpen(true);
    }, [setMobileDrawerOpen]);

    return (
      <header className="relative overflow-hidden px-5 pt-6 pb-5 sm:px-8 sm:pt-10 sm:pb-6">
        <Image
          src={theme.image}
          alt={`Capa do curso ${course.name}`}
          preload
          fill
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-linear-to-r from-zinc-900 via-zinc-950/88 to-zinc-950/65" />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 lg:hidden">
              <button
                type="button"
                onClick={handleOpenDrawer}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" />
                <span>Menu do curso</span>
              </button>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white">
              {course.name}
            </h1>

            <CourseHeaderMetrics course={course} />
          </div>

          <CourseHeaderProgressAction course={course} theme={theme} />
        </div>
      </header>
    );
  },
);
