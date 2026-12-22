"use client";

import CourseGraphDialog from "@/features/courses/components/course/node-graphs/course-graph-dialog";
import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import {
  CourseSummary,
  SemesterSummary,
  summarizeSemester,
} from "@/features/courses/lib/catalog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import {
  BookOpen,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock,
  FileText,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Layers,
  Play,
  PlayCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo, useCallback, useMemo, useState } from "react";

interface CourseDossierCardProps {
  summary: CourseSummary;
  singleCourseMode?: boolean;
}

const formatPrerequisites = (
  prerequisites: ReadonlyArray<{ id: string; name: string }>,
): string => {
  const preview = prerequisites.slice(0, 2).map((item) => item.name);
  const remaining = prerequisites.length - preview.length;
  return remaining > 0 ? `${preview.join(", ")} +${remaining}` : preview.join(", ");
};

const StageSection = memo(({
  courseSlug,
  semesterSummary,
  showExpandToggle,
  totalSemesters,
  showAllStages,
  singleCourseMode,
  onToggleShowAll,
}: {
  courseSlug: string;
  semesterSummary: SemesterSummary;
  showExpandToggle: boolean;
  totalSemesters: number;
  showAllStages: boolean;
  singleCourseMode: boolean;
  onToggleShowAll: () => void;
}) => {
  const { semester } = semesterSummary;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {`Etapa ${semester.number}`}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400 sm:text-sm">
            <span>{`${semesterSummary.subjectsCount} disciplinas`}</span>
            <span>{`${semesterSummary.lessonsCount} aulas`}</span>
            {semesterSummary.totalDurationSeconds > 0 && (
              <span>{formatDuration(semesterSummary.totalDurationSeconds)}</span>
            )}
            {semesterSummary.booksCount > 0 && (
              <span>
                {`${semesterSummary.booksCount} ${
                  semesterSummary.booksCount === 1 ? "livro indicado" : "livros indicados"
                }`}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {showExpandToggle && totalSemesters > 1 && (
            <button
              type="button"
              onClick={onToggleShowAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-900/75 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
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
          )}

        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {semester.subjects.map((subject) => (
          <div
            key={subject.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800/85 bg-zinc-900/45 p-4 transition-colors hover:border-zinc-700 hover:bg-zinc-900/85"
          >
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md border border-zinc-700/80 bg-zinc-950 px-1.5 font-mono text-xs font-medium text-zinc-300">
                  {String(subject.number).padStart(2, "0")}
                </span>
                <h4 className="text-base font-medium leading-snug text-zinc-100">
                  {subject.name}
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <PlayCircle className="h-3.5 w-3.5 text-zinc-500" />
                  <span>{`${subject.lessons} aulas`}</span>
                </span>
                {subject.lessonsDurationSeconds > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <FileText className="h-3 w-3 text-zinc-500" />
                  <span>Leitura</span>
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <FlaskConical className="h-3 w-3 text-zinc-500" />
                  <span>Lab</span>
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <HelpCircle className="h-3 w-3 text-zinc-500" />
                  <span>Questões</span>
                </span>
                {subject.books.length > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                    <span>
                      {`${subject.books.length} ${
                        subject.books.length === 1 ? "livro" : "livros"
                      }`}
                    </span>
                  </span>
                )}
              </div>

              {subject.prerequisites.length > 0 && (
                <p className="text-xs leading-relaxed text-zinc-400">
                  <span className="text-zinc-500">Pré-requisitos: </span>
                  <span>{formatPrerequisites(subject.prerequisites)}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
              <Link
                href={routes.subject(subject.slug)}
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700/80 bg-zinc-950/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-800 hover:text-white"
              >
                <Play className="h-3 w-3" />
                <span>Abrir módulo completo</span>
              </Link>

              {!singleCourseMode && (
                <Link
                  href={routes.curriculum(courseSlug)}
                  prefetch={false}
                  className="text-xs text-zinc-400 transition-colors hover:text-zinc-200"
                >
                  Ver na grade
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

export const CourseDossierCard = memo(({
  summary,
  singleCourseMode = false,
}: CourseDossierCardProps) => {
  const { course } = summary;
  const theme = getCourseVisualTheme(course.slug);
  const semesterSummaries = useMemo(
    () => course.semesters.map(summarizeSemester),
    [course.semesters],
  );

  const [selectedSemesterNumber, setSelectedSemesterNumber] = useState<number>(
    course.semesters[0]?.number ?? 1,
  );
  const [showAllStages, setShowAllStages] = useState(false);

  const handleToggleShowAll = useCallback(() => {
    setShowAllStages((prev) => !prev);
  }, []);

  const activeSemesterSummary =
    semesterSummaries.find((s) => s.semester.number === selectedSemesterNumber) ??
    semesterSummaries[0];

  const visibleSemesters = showAllStages
    ? semesterSummaries
    : activeSemesterSummary
      ? [activeSemesterSummary]
      : [];

  return (
    <article
      id={`curso-${course.slug}`}
      className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/90 shadow-xl shadow-black/30"
    >
      <div className="relative overflow-hidden border-b border-zinc-800/80">
        <Image
          src={theme.image}
          alt={`Capa do curso ${course.name}`}
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-linear-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/75" />

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={cn("font-normal", theme.accentPill)}>
                {`${summary.semestersCount} etapas`}
              </Badge>
              <Badge
                variant="outline"
                className="border-zinc-700 bg-zinc-900/80 font-normal text-zinc-200"
              >
                {`${summary.subjectsCount} disciplinas`}
              </Badge>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              {course.name}
            </h2>

            <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {theme.tagline}
            </p>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            <dl className="grid grid-cols-3 gap-4 rounded-xl border border-zinc-800/90 bg-zinc-950/80 px-4 py-3 backdrop-blur-xs">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <PlayCircle className="h-3.5 w-3.5" />
                  <span>Aulas</span>
                </dt>
                <dd className="mt-1 font-mono text-base font-medium text-zinc-100">
                  {summary.lessonsCount}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Carga horária</span>
                </dt>
                <dd className="mt-1 font-mono text-base font-medium text-zinc-100">
                  {summary.totalDurationSeconds > 0
                    ? formatDuration(summary.totalDurationSeconds)
                    : "Em breve"}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Bibliografias</span>
                </dt>
                <dd className="mt-1 font-mono text-base font-medium text-zinc-100">
                  {summary.booksCount}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-2.5">
              {singleCourseMode ? (
                <CourseGraphDialog course={course} />
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="h-10 border-zinc-700 bg-zinc-900/80 text-zinc-100 hover:bg-zinc-800"
                >
                  <Link href={routes.curriculum(course.slug)} prefetch={false} className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4" />
                    <span>Explorar grade</span>
                  </Link>
                </Button>
              )}
              <Button asChild className={cn("h-10 font-medium", theme.buttonPrimary)}>
                <Link href={routes.myCourse(course.slug)} prefetch={false} className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  <span>Começar estudos</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Separator className={cn("data-[orientation=horizontal]:h-0.5", theme.accentBar)} />

      {semesterSummaries.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="border-b border-zinc-800/80 bg-zinc-900/35 p-4 sm:p-5 lg:border-b-0 lg:border-r">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <Layers className="h-3.5 w-3.5" />
                <span>Etapas do curso</span>
              </span>
              {semesterSummaries.length > 1 && (
                <button
                  type="button"
                  onClick={handleToggleShowAll}
                  className={cn(
                    "cursor-pointer text-xs font-medium hover:underline",
                    theme.accentText,
                  )}
                >
                  {showAllStages ? "Focar etapa" : "Ver todas"}
                </button>
              )}
            </div>

            <div
              className="flex flex-row gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:pb-0"
              role="tablist"
              aria-label={`Etapas de ${course.name}`}
            >
              {semesterSummaries.map((semesterSummary) => {
                const { semester } = semesterSummary;
                const isSelected =
                  !showAllStages && semester.number === activeSemesterSummary?.semester.number;

                return (
                  <button
                    key={semester.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setShowAllStages(false);
                      setSelectedSemesterNumber(semester.number);
                    }}
                    className={cn(
                      "min-w-44 shrink-0 cursor-pointer rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 lg:min-w-0",
                      isSelected
                        ? theme.activeTab
                        : "border-zinc-800/90 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900/80 hover:text-white",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">
                        {`Etapa ${semester.number}`}
                      </span>
                      <span className="font-mono text-xs text-zinc-400">
                        {`${semesterSummary.subjectsCount} ${
                          semesterSummary.subjectsCount === 1 ? "matéria" : "matérias"
                        }`}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-400">
                      <span>{`${semesterSummary.lessonsCount} aulas`}</span>
                      {semesterSummary.totalDurationSeconds > 0 && (
                        <span>{formatDuration(semesterSummary.totalDurationSeconds)}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="p-5 sm:p-7">
            <div className="space-y-10">
              {visibleSemesters.map((semesterSummary, index) => (
                <StageSection
                  key={semesterSummary.semester.id}
                  courseSlug={course.slug}
                  semesterSummary={semesterSummary}
                  showExpandToggle={index === 0}
                  totalSemesters={semesterSummaries.length}
                  showAllStages={showAllStages}
                  singleCourseMode={singleCourseMode}
                  onToggleShowAll={handleToggleShowAll}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </article>
  );
});

export default CourseDossierCard;
