"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import SubjectProgressTile from "@/features/progress/components/workspace/subject-progress-tile";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import {
  buildCourseProgressSummary,
  filterCourseProgressSemesters,
  ProgressStatusFilter,
} from "@/features/progress/lib/course-progress";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Progress } from "@/shared/components/ui/progress";
import { Separator } from "@/shared/components/ui/separator";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  GitBranch,
  Play,
  PlayCircle,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

interface CourseProgressDashboardProps {
  course: Course;
  headingLevel?: "h1" | "h2";
  showAllCoursesLink?: boolean;
  initialSemesterNumber?: number | null;
}

export const CourseProgressDashboard = ({
  course,
  headingLevel = "h2",
  showAllCoursesLink = false,
  initialSemesterNumber = null,
}: CourseProgressDashboardProps) => {
  const { getSubjectLessonProgress } = useUserSubjectLessonProgress();
  const theme = getCourseVisualTheme(course.slug);
  const HeadingTag = headingLevel;

  const [statusFilter, setStatusFilter] = useState<ProgressStatusFilter>("all");
  const [selectedSemester, setSelectedSemester] = useState<number | null>(
    initialSemesterNumber,
  );
  const [query, setQuery] = useState("");

  const summary = useMemo(
    () => buildCourseProgressSummary(course, getSubjectLessonProgress),
    [course, getSubjectLessonProgress],
  );

  const filteredSemesters = useMemo(
    () =>
      filterCourseProgressSemesters(summary.semesters, {
        status: statusFilter,
        semesterNumber: selectedSemester,
        query,
      }),
    [summary.semesters, statusFilter, selectedSemester, query],
  );

  const hasActiveFilters =
    statusFilter !== "all" || selectedSemester !== null || query.trim().length > 0;

  const resetFilters = () => {
    setStatusFilter("all");
    setSelectedSemester(null);
    setQuery("");
  };

  const primaryActionLabel =
    summary.inProgressSubjects > 0
      ? "Continuar de onde parei"
      : summary.completedSubjects === summary.totalSubjects && summary.totalSubjects > 0
        ? "Revisar curso"
        : "Começar estudos";

  const statusTabs: Array<{
    value: ProgressStatusFilter;
    label: string;
    count: number;
  }> = [
    { value: "all", label: "Todas", count: summary.totalSubjects },
    { value: "in_progress", label: "Em andamento", count: summary.inProgressSubjects },
    { value: "not_started", label: "Não iniciadas", count: summary.notStartedSubjects },
    { value: "completed", label: "Concluídas", count: summary.completedSubjects },
  ];

  return (
    <section
      aria-label={`Progresso de ${course.name}`}
      className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/90 shadow-xl shadow-black/30"
    >
      <div className="relative overflow-hidden border-b border-zinc-800/80">
        <Image
          src={theme.image}
          alt={`Capa do curso ${course.name}`}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-linear-to-r from-zinc-950 via-zinc-950/92 to-zinc-950/80" />

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {showAllCoursesLink && (
                  <Link
                    href={routes.myCourse()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900/85 px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Todos os cursos</span>
                  </Link>
                )}
                <Badge variant="outline" className={cn("font-normal", theme.accentPill)}>
                  {`${summary.semesters.length} etapas`}
                </Badge>
                <Badge
                  variant="outline"
                  className="border-zinc-700 bg-zinc-900/80 font-normal text-zinc-200"
                >
                  {`${summary.totalSubjects} disciplinas`}
                </Badge>
              </div>

              <HeadingTag className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                {course.name}
              </HeadingTag>

              <p className="max-w-2xl text-sm leading-relaxed text-zinc-300">
                {theme.tagline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                asChild
                variant="outline"
                className="h-10 border-zinc-700 bg-zinc-900/80 text-zinc-100 hover:bg-zinc-800"
              >
                <Link href={routes.curriculum(course.slug)} className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4" />
                  <span>Ver grade</span>
                </Link>
              </Button>

              {summary.nextSubject && (
                <Button asChild className={cn("h-10 font-medium", theme.buttonPrimary)}>
                  <Link
                    href={routes.myCourseSubject(
                      course.slug,
                      summary.nextSubject.info.semester.number,
                      summary.nextSubject.number,
                    )}
                    className="flex items-center gap-2"
                  >
                    <Play className="h-4 w-4" />
                    <span>{primaryActionLabel}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/75 p-4 sm:p-5 backdrop-blur-xs">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-zinc-400">
                  Progresso geral do curso
                </span>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-3xl font-bold text-white sm:text-4xl">
                    {`${summary.percentage}%`}
                  </span>
                  {summary.nextSubject && (
                    <span className="text-xs text-zinc-400 sm:text-sm">
                      <span>Próxima disciplina: </span>
                      <Link
                        href={routes.myCourseSubject(
                          course.slug,
                          summary.nextSubject.info.semester.number,
                          summary.nextSubject.number,
                        )}
                        className={cn("font-medium hover:underline", theme.accentText)}
                      >
                        {summary.nextSubject.name}
                      </Link>
                    </span>
                  )}
                </div>
              </div>

              <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-300 sm:text-sm">
                <div className="flex items-center gap-1.5">
                  <PlayCircle className="h-4 w-4 text-zinc-500" />
                  <dt className="sr-only">Aulas concluídas</dt>
                  <dd className="font-mono">
                    {`${summary.completedLessons}/${summary.totalLessons} aulas`}
                  </dd>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-zinc-500" />
                  <dt className="sr-only">Disciplinas concluídas</dt>
                  <dd className="font-mono">
                    {`${summary.completedSubjects}/${summary.totalSubjects} disciplinas`}
                  </dd>
                </div>
                {summary.totalDurationSeconds > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-zinc-500" />
                    <dt className="sr-only">Carga horária</dt>
                    <dd className="font-mono">
                      {formatDuration(summary.totalDurationSeconds)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <Progress value={summary.percentage} className="mt-3.5 h-2.5 bg-zinc-800/90" />
          </div>
        </div>
      </div>

      <Separator className={cn("data-[orientation=horizontal]:h-0.5", theme.accentBar)} />

      <div className="flex flex-col gap-4 border-b border-zinc-800/80 bg-zinc-900/35 p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <fieldset className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
            <legend className="sr-only">Filtrar por status</legend>
            {statusTabs.map((tab) => {
              const isSelected = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={cn(
                    "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    isSelected
                      ? theme.activeTab
                      : "border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700 hover:text-white",
                  )}
                >
                  {`${tab.label} (${tab.count})`}
                </button>
              );
            })}
          </fieldset>

          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              type="search"
              aria-label="Buscar disciplina no curso"
              placeholder="Buscar disciplina..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-9 border-zinc-800 bg-zinc-950/80 pl-9 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500"
            />
            {query && (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-zinc-400 hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {summary.semesters.length > 1 && (
          <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
            <legend className="sr-only">Filtrar por etapa</legend>
            <button
              type="button"
              onClick={() => setSelectedSemester(null)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                selectedSemester === null
                  ? theme.activeTab
                  : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
              )}
            >
              Todas as etapas
            </button>
            {summary.semesters.map(({ semester, percentage }) => {
              const isSelected = selectedSemester === semester.number;
              return (
                <button
                  key={semester.id}
                  type="button"
                  onClick={() =>
                    setSelectedSemester((prev) =>
                      prev === semester.number ? null : semester.number,
                    )
                  }
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                    isSelected
                      ? theme.activeTab
                      : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                  )}
                >
                  {percentage > 0
                    ? `Etapa ${semester.number} (${percentage}%)`
                    : `Etapa ${semester.number}`}
                </button>
              );
            })}
          </fieldset>
        )}
      </div>

      <div className="space-y-8 p-5 sm:p-7">
        {filteredSemesters.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/35 p-8 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-zinc-500" />
            <h3 className="mt-3 text-base font-medium text-zinc-200">
              Nenhuma disciplina encontrada com esses filtros
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              Limpe os filtros para visualizar todas as matérias do curso novamente.
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="mt-4 cursor-pointer border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800"
              >
                Mostrar curso inteiro
              </Button>
            )}
          </div>
        ) : (
          filteredSemesters.map((semesterEntry) => (
            <div
              key={semesterEntry.semester.id}
              id={`etapa-${semesterEntry.semester.number}`}
              className="space-y-4"
            >
              <div className="flex flex-col gap-3 border-b border-zinc-800/80 pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="text-lg font-semibold text-white sm:text-xl">
                    {`Etapa ${semesterEntry.semester.number}`}
                  </h3>
                  <span className="text-xs text-zinc-400">
                    {`${semesterEntry.completedSubjects}/${semesterEntry.subjects.length} disciplinas concluídas`}
                  </span>
                </div>

                <div className="flex items-center gap-3 sm:min-w-60">
                  <span className="text-xs text-zinc-400">
                    {`${semesterEntry.completedLessons}/${semesterEntry.totalLessons} aulas`}
                  </span>
                  <Progress
                    value={semesterEntry.percentage}
                    className="h-2 flex-1 bg-zinc-800/90"
                  />
                  <span className="w-10 text-right font-mono text-xs font-medium text-zinc-200">
                    {`${semesterEntry.percentage}%`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {semesterEntry.subjects.map((item) => (
                  <SubjectProgressTile
                    key={item.subject.id}
                    courseSlug={course.slug}
                    semesterNumber={semesterEntry.semester.number}
                    item={item}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CourseProgressDashboard;
