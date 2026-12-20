"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import SubjectProgressTile from "@/features/progress/components/workspace/subject-progress-tile";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import {
  buildCourseProgressSummary,
  CourseProgressSummary,
  filterCourseProgressSemesters,
  ProgressStatusFilter,
} from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Progress } from "@/shared/components/ui/progress";
import { Separator } from "@/shared/components/ui/separator";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  PanelLeftOpen,
  Play,
  PlayCircle,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";

type CourseVisualTheme = ReturnType<typeof getCourseVisualTheme>;

const STATUS_TABS: ReadonlyArray<{
  value: ProgressStatusFilter;
  label: string;
}> = [
    { value: "all", label: "Todas" },
    { value: "in_progress", label: "Em andamento" },
    { value: "completed", label: "Concluídas" },
  ];

const INACTIVE_TAB_CLASS =
  "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200";

interface CourseHeaderProps {
  course: Course;
  summary: CourseProgressSummary;
  theme: CourseVisualTheme;
  resumeLessonId: string | null;
  onOpenMobileDrawer: () => void;
}

const CourseHeader = ({
  course,
  summary,
  theme,
  resumeLessonId,
  onOpenMobileDrawer,
}: CourseHeaderProps) => {
  const primaryActionLabel =
    summary.inProgressSubjects > 0
      ? "Continuar estudos"
      : summary.completedSubjects === summary.totalSubjects &&
        summary.totalSubjects > 0
        ? "Revisar curso"
        : "Começar estudos";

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
              onClick={onOpenMobileDrawer}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white"
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
              <span>Menu do curso</span>
            </button>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            {course.name}
          </h1>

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
        </div>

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
      </div>
    </header>
  );
};

interface CourseContentProps {
  summary: CourseProgressSummary;
  theme: CourseVisualTheme;
  selectedSemester: number | null;
  hasEtapaParam: boolean;
  onSelectSemester: (semesterNumber: number | null) => void;
  getSubjectResumeLessonId: (subject: {
    id: string;
    firstLessonId: string | null;
  }) => string | null;
}

const StageParamSync = ({
  validSemesterNumbers,
  onSync,
}: {
  validSemesterNumbers: ReadonlySet<number>;
  onSync: (semesterNumber: number | null, hasEtapaParam: boolean) => void;
}) => {
  const searchParams = useSearchParams();
  const rawEtapa = searchParams.get("etapa");

  useEffect(() => {
    if (!rawEtapa) {
      onSync(null, false);
      return;
    }

    const parsedStage = Number(rawEtapa);
    onSync(
      Number.isInteger(parsedStage) && validSemesterNumbers.has(parsedStage)
        ? parsedStage
        : null,
      true,
    );
  }, [onSync, rawEtapa, validSemesterNumbers]);

  return null;
};

const CourseContent = ({
  summary,
  theme,
  selectedSemester,
  hasEtapaParam,
  onSelectSemester,
  getSubjectResumeLessonId,
}: CourseContentProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const [statusFilter, setStatusFilter] = useState<ProgressStatusFilter>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const filteredSemesters = useMemo(
    () =>
      filterCourseProgressSemesters(summary.semesters, {
        status: statusFilter,
        semesterNumber: selectedSemester,
        query: deferredQuery,
      }),
    [summary.semesters, statusFilter, selectedSemester, deferredQuery],
  );

  const hasActiveFilters =
    statusFilter !== "all" ||
    selectedSemester !== null ||
    query.trim().length > 0;

  const selectSemester = useCallback(
    (semesterNumber: number | null) => {
      onSelectSemester(semesterNumber);
      if (semesterNumber === null && hasEtapaParam) {
        router.replace(pathname, { scroll: false });
      }
    },
    [hasEtapaParam, onSelectSemester, pathname, router],
  );

  const resetFilters = useCallback(() => {
    setStatusFilter("all");
    selectSemester(null);
    setQuery("");
  }, [selectSemester]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-5 sm:px-8">
      <div className="flex flex-col gap-3 border-b border-zinc-800/80 py-4 xl:flex-row xl:items-center xl:justify-between">
        {summary.semesters.length > 1 ? (
          <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
            <legend className="sr-only">Filtrar por etapa</legend>
            <button
              type="button"
              onClick={() => selectSemester(null)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                selectedSemester === null ? theme.activeTab : INACTIVE_TAB_CLASS,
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
                    selectSemester(isSelected ? null : semester.number)
                  }
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                    isSelected ? theme.activeTab : INACTIVE_TAB_CLASS,
                  )}
                >
                  {percentage > 0
                    ? `Etapa ${semester.number} (${percentage}%)`
                    : `Etapa ${semester.number}`}
                </button>
              );
            })}
          </fieldset>
        ) : (
          <div />
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
            <legend className="sr-only">Filtrar por status</legend>
            {STATUS_TABS.map((tab) => {
              const isSelected = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                    isSelected ? theme.activeTab : INACTIVE_TAB_CLASS,
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </fieldset>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <Input
              type="search"
              aria-label="Buscar disciplina no curso"
              placeholder="Buscar disciplina..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-8 border-zinc-800 bg-zinc-900/70 pr-8 pl-8 text-xs text-zinc-100 placeholder:text-zinc-500"
            />
            {query ? (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-zinc-400 hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="space-y-8 pt-6 pb-8">
        {filteredSemesters.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 p-8 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-zinc-500" />
            <h2 className="mt-3 text-base font-medium text-zinc-200">
              Nenhuma disciplina encontrada com esses filtros
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Limpe os filtros para visualizar todas as matérias do curso
              novamente.
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="mt-4 cursor-pointer border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800"
              >
                Mostrar curso inteiro
              </Button>
            ) : null}
          </div>
        ) : (
          filteredSemesters.map((semesterEntry) => (
            <section
              key={semesterEntry.semester.id}
              id={`etapa-${semesterEntry.semester.number}`}
              className="space-y-3.5"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-baseline gap-3">
                  <h2 className="text-lg font-semibold text-white">
                    {`Etapa ${semesterEntry.semester.number}`}
                  </h2>
                  <span className="text-xs text-zinc-400">
                    {`${semesterEntry.completedSubjects}/${semesterEntry.subjects.length} disciplinas`}
                  </span>
                </div>

                <div className="flex items-center gap-3 sm:min-w-52">
                  <span className="font-mono text-xs text-zinc-400">
                    {`${semesterEntry.completedLessons}/${semesterEntry.totalLessons} aulas`}
                  </span>
                  <Progress
                    value={semesterEntry.percentage}
                    className="h-1.5 flex-1 bg-zinc-800/90"
                  />
                  <span className="w-9 text-right font-mono text-xs font-medium text-zinc-200">
                    {`${semesterEntry.percentage}%`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {semesterEntry.subjects.map((item) => (
                  <SubjectProgressTile
                    key={item.subject.id}
                    item={item}
                    resumeLessonId={getSubjectResumeLessonId(item.subject)}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};

interface CourseProgressDashboardProps {
  course: Course;
}

export const CourseProgressDashboard = ({
  course,
}: CourseProgressDashboardProps) => {
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const [hasEtapaParam, setHasEtapaParam] = useState<boolean>(false);
  const validSemesterNumbers = useMemo(
    () => new Set(course.semesters.map((semester) => semester.number)),
    [course.semesters],
  );

  const handleSyncStageParam = useCallback(
    (semesterNumber: number | null, hasParam: boolean) => {
      setSelectedSemester(semesterNumber);
      setHasEtapaParam(hasParam);
    },
    [],
  );

  const { setMobileDrawerOpen } = useCourseWorkspaceActions();
  const handleOpenMobileDrawer = useCallback(() => {
    setMobileDrawerOpen(true);
  }, [setMobileDrawerOpen]);
  const { getSubjectLessonProgress, getSubjectResumeLessonId } =
    useUserSubjectLessonProgress();
  const theme = getCourseVisualTheme(course.slug);

  const summary = useMemo(
    () => buildCourseProgressSummary(course, getSubjectLessonProgress),
    [course, getSubjectLessonProgress],
  );

  const headerResumeLessonId = summary.nextSubject
    ? getSubjectResumeLessonId(summary.nextSubject)
    : null;

  return (
    <div className="flex w-full flex-col">
      <Suspense fallback={null}>
        <StageParamSync
          validSemesterNumbers={validSemesterNumbers}
          onSync={handleSyncStageParam}
        />
      </Suspense>

      <CourseHeader
        course={course}
        summary={summary}
        theme={theme}
        resumeLessonId={headerResumeLessonId}
        onOpenMobileDrawer={handleOpenMobileDrawer}
      />

      <Separator
        className={cn("data-[orientation=horizontal]:h-0.5", theme.accentBar)}
      />

      <CourseContent
        summary={summary}
        theme={theme}
        selectedSemester={selectedSemester}
        hasEtapaParam={hasEtapaParam}
        onSelectSemester={setSelectedSemester}
        getSubjectResumeLessonId={getSubjectResumeLessonId}
      />
    </div>
  );
};

export default CourseProgressDashboard;