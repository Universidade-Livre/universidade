"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import CourseProgressDashboard from "@/features/progress/components/workspace/course-progress-dashboard";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { buildCourseProgressSummary } from "@/features/progress/lib/course-progress";
import { Badge } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

interface MyCoursesWorkspaceProps {
  courses: Course[];
}

export const MyCoursesWorkspace = ({ courses }: MyCoursesWorkspaceProps) => {
  const { getSubjectLessonProgress } = useUserSubjectLessonProgress();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const summaries = useMemo(
    () =>
      courses.map((course) =>
        buildCourseProgressSummary(course, getSubjectLessonProgress),
      ),
    [courses, getSubjectLessonProgress],
  );

  const defaultSummary = useMemo(() => {
    const mostActive = [...summaries].sort(
      (a, b) => b.completedLessons - a.completedLessons,
    )[0];
    if (mostActive && mostActive.completedLessons > 0) {
      return mostActive;
    }
    return summaries[0];
  }, [summaries]);

  const activeSummary =
    summaries.find((entry) => entry.course.slug === selectedSlug) ??
    defaultSummary;

  if (summaries.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/70 p-10 text-center">
        <h1 className="text-2xl font-semibold text-zinc-100">
          Nenhum curso disponível no momento
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Execute{" "}
          <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">
            npm run setup
          </code>{" "}
          para popular os currículos iniciais.
        </p>
      </section>
    );
  }

  return (
    <div className="flex w-full flex-col gap-8 pb-12">
      <section aria-labelledby="meu-progresso-titulo" className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1
              id="meu-progresso-titulo"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Meu progresso nos cursos
            </h1>
            <p className="text-sm text-zinc-400">
              Acompanhe cada graduação por completo em uma única página e retome suas aulas imediatamente.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {summaries.map((summary) => {
            const theme = getCourseVisualTheme(summary.course.slug);
            const isSelected = activeSummary?.course.slug === summary.course.slug;

            return (
              <div
                key={summary.course.id}
                className={cn(
                  "flex flex-col justify-between gap-4 rounded-xl border p-5 transition-colors",
                  isSelected
                    ? "border-zinc-600 bg-zinc-900/90 shadow-lg shadow-black/25"
                    : "border-zinc-800/90 bg-zinc-950/85 hover:border-zinc-700 hover:bg-zinc-900/55",
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      aria-label={`Selecionar ${summary.course.name}`}
                      onClick={() => setSelectedSlug(summary.course.slug)}
                      className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn("inline-block h-2.5 w-2.5 rounded-full", theme.accentBar)}
                        />
                        <h2 className="truncate text-lg font-semibold text-white">
                          {summary.course.name}
                        </h2>
                      </div>
                    </button>

                    <Badge variant="outline" className={cn("shrink-0 font-mono", theme.accentPill)}>
                      {`${summary.percentage}%`}
                    </Badge>
                  </div>

                  <Progress value={summary.percentage} className="h-2 bg-zinc-800/90" />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                    <span>
                      {`${summary.completedLessons} de ${summary.totalLessons} aulas concluídas`}
                    </span>
                    <span>
                      {`${summary.completedSubjects} de ${summary.totalSubjects} disciplinas`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(summary.course.slug)}
                    className={cn(
                      "cursor-pointer text-xs font-medium transition-colors",
                      isSelected ? theme.accentText : "text-zinc-300 hover:text-white",
                    )}
                  >
                    {isSelected ? "Exibindo curso completo abaixo" : "Visualizar curso completo"}
                  </button>

                  <Link
                    href={routes.myCourse(summary.course.slug)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-white"
                  >
                    <span>Abrir página</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {activeSummary && (
        <CourseProgressDashboard
          key={activeSummary.course.id}
          course={activeSummary.course}
          headingLevel="h2"
        />
      )}
    </div>
  );
};

export default MyCoursesWorkspace;
