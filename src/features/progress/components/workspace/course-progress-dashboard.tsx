"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import QuickStudySearch, {
  StudySearchItem,
} from "@/features/learning/components/search/quick-study-search";
import {
  aggregateCourseResources,
  CourseAggregatedResources,
} from "@/features/learning/lib/subject-resources";
import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import SubjectProgressTile from "@/features/progress/components/workspace/subject-progress-tile";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import {
  buildCourseProgressSummary,
  ProgressStatusFilter,
  filterCourseProgressSemesters,
} from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import {
  BookOpen,
  Clock,
  FlaskConical,
  MessagesSquare,
  PanelLeftOpen,
  Play,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const STATUS_TABS: ReadonlyArray<{
  value: ProgressStatusFilter;
  label: string;
}> = [
  { value: "all", label: "Todas" },
  { value: "in_progress", label: "Em andamento" },
  { value: "completed", label: "Concluídas" },
];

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

export const buildCourseSearchItems = (
  resources: CourseAggregatedResources,
): StudySearchItem[] => {
  const items: StudySearchItem[] = [];

  for (const subject of resources.subjects) {
    items.push({
      id: `mod-${subject.id}`,
      title: subject.name,
      subtitle: `${subject.lessons} aulas · Plano completo da disciplina`,
      kind: "module",
      href: routes.subject(subject.slug),
    });
  }

  for (const { subject, lab } of resources.allLabs) {
    items.push({
      id: `lab-${lab.id}`,
      title: lab.title,
      subtitle: `${subject.name} · ${lab.environment}`,
      kind: "lab",
      href: routes.subjectLabs(subject.slug),
    });
  }

  for (const { subject, document } of resources.allDocuments) {
    items.push({
      id: `doc-${document.id}`,
      title: document.title,
      subtitle: `${subject.name} · ${document.readingTimeMinutes} min de leitura`,
      kind: "document",
      href: routes.subjectReadings(subject.slug),
    });
  }

  for (const { subject, book } of resources.allBooks) {
    items.push({
      id: `book-${subject.slug}-${book.id}`,
      title: book.title,
      subtitle: `${subject.name} · ${book.authors}`,
      kind: "book",
      href: routes.subjectBooks(subject.slug),
    });
  }

  return items;
};

interface CourseProgressDashboardProps {
  course: Course;
}

export const CourseProgressDashboard = ({
  course,
}: CourseProgressDashboardProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const [hasEtapaParam, setHasEtapaParam] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<ProgressStatusFilter>("all");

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
  const { getSubjectLessonProgress, getSubjectResumeLessonId } =
    useUserSubjectLessonProgress();
  const theme = getCourseVisualTheme(course.slug);

  const summary = useMemo(
    () => buildCourseProgressSummary(course, getSubjectLessonProgress),
    [course, getSubjectLessonProgress],
  );

  const resources = useMemo(() => aggregateCourseResources(course), [course]);
  const searchItems = useMemo(
    () => buildCourseSearchItems(resources),
    [resources],
  );

  const activeSubject =
    summary.nextSubject ?? course.semesters[0]?.subjects[0] ?? null;
  const resumeLessonId = activeSubject
    ? getSubjectResumeLessonId(activeSubject)
    : null;

  const filteredSemesters = useMemo(
    () =>
      filterCourseProgressSemesters(summary.semesters, {
        status: statusFilter,
        semesterNumber: selectedSemester,
        query: "",
      }),
    [summary.semesters, statusFilter, selectedSemester],
  );

  const selectSemester = useCallback(
    (semesterNumber: number | null) => {
      setSelectedSemester(semesterNumber);
      if (semesterNumber === null && hasEtapaParam) {
        router.replace(pathname, { scroll: false });
      }
    },
    [hasEtapaParam, pathname, router],
  );

  return (
    <div className="flex w-full flex-col">
      <Suspense fallback={null}>
        <StageParamSync
          validSemesterNumbers={validSemesterNumbers}
          onSync={handleSyncStageParam}
        />
      </Suspense>

      {/* Sober Academic Header */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 px-5 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                  <span>Navegação do curso</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
                    theme.accentPill,
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", theme.accentDot)} />
                  <span>{theme.areaLabel}</span>
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                {course.name}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
                {course.description || theme.tagline}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <QuickStudySearch
                items={searchItems}
                placeholder="Buscar disciplina, leitura ou lab"
              />

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={routes.coursePractice(course.slug)}
                  prefetch={false}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
                >
                  <FlaskConical className="h-3.5 w-3.5 text-zinc-400" />
                  <span>{`Labs e questões (${resources.allLabs.length + resources.allQuestions.length})`}</span>
                </Link>
                <Link
                  href={routes.courseLibrary(course.slug)}
                  prefetch={false}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
                  <span>{`Biblioteca (${resources.allDocuments.length + resources.allBooks.length})`}</span>
                </Link>
                <Link
                  href={routes.courseCommunity(course.slug)}
                  prefetch={false}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
                >
                  <MessagesSquare className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Fórum</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Compact Executive Metrics + Active Discipline Strip */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-800/90 bg-zinc-900/45 p-4 sm:p-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-400">
                <span>
                  <strong className="font-mono font-semibold text-zinc-100">
                    {`${summary.completedSubjects}/${summary.totalSubjects}`}
                  </strong>{" "}
                  disciplinas concluídas
                </span>
                <span>
                  <strong className="font-mono font-semibold text-zinc-100">
                    {`${summary.completedLessons}/${summary.totalLessons}`}
                  </strong>{" "}
                  aulas
                </span>
                {summary.totalDurationSeconds > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{formatDuration(summary.totalDurationSeconds)}</span>
                  </span>
                )}
                <span className="font-mono font-medium text-zinc-200">
                  {`${summary.percentage}% do curso`}
                </span>
              </div>

              <Progress
                value={summary.percentage}
                className="h-1.5 max-w-xl bg-zinc-800"
              />

              {activeSubject && (
                <p className="text-xs text-zinc-400">
                  <span>Disciplina atual recomendada: </span>
                  <Link
                    href={routes.subject(activeSubject.slug)}
                    prefetch={false}
                    className="font-medium text-zinc-100 underline-offset-4 hover:underline"
                  >
                    {activeSubject.name}
                  </Link>
                </p>
              )}
            </div>

            {activeSubject && (
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  asChild
                  size="sm"
                  className={cn("h-9 font-medium", theme.buttonPrimary)}
                >
                  <Link
                    href={routes.subject(activeSubject.slug)}
                    prefetch={false}
                  >
                    <span>Abrir disciplina</span>
                  </Link>
                </Button>

                {resumeLessonId && (
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="h-9 border-zinc-700 bg-zinc-950 text-zinc-200 hover:bg-zinc-800 hover:text-white"
                  >
                    <Link
                      href={routes.lesson(resumeLessonId)}
                      prefetch={false}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Continuar aula</span>
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Curriculum Stages Body */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          {summary.semesters.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectSemester(null)}
                className={cn(
                  "cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  selectedSemester === null
                    ? theme.activeTab
                    : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200",
                )}
              >
                Todas as etapas
              </button>
              {summary.semesters.map(({ semester }) => {
                const isSelected = selectedSemester === semester.number;
                return (
                  <button
                    key={semester.id}
                    type="button"
                    onClick={() =>
                      selectSemester(isSelected ? null : semester.number)
                    }
                    className={cn(
                      "cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                      isSelected
                        ? theme.activeTab
                        : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200",
                    )}
                  >
                    {`Etapa ${semester.number}`}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  "cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  statusFilter === tab.value
                    ? theme.activeTab
                    : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredSemesters.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 p-10 text-center">
            <p className="text-sm font-medium text-zinc-200">
              Nenhuma disciplina encontrada para este filtro
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setStatusFilter("all");
                selectSemester(null);
              }}
              className="mt-3 cursor-pointer border-zinc-700 bg-zinc-900 text-zinc-100"
            >
              Mostrar todas as disciplinas
            </Button>
          </div>
        ) : (
          <div className="space-y-9">
            {filteredSemesters.map((semesterEntry) => (
              <section
                key={semesterEntry.semester.id}
                id={`etapa-${semesterEntry.semester.number}`}
                className="space-y-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-baseline gap-3">
                    <h2 className="text-base font-semibold text-zinc-100 sm:text-lg">
                      {`Etapa ${semesterEntry.semester.number}`}
                    </h2>
                    <span className="text-xs text-zinc-500">
                      {`${semesterEntry.completedSubjects}/${semesterEntry.subjects.length} disciplinas concluídas`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 sm:min-w-48">
                    <Progress
                      value={semesterEntry.percentage}
                      className="h-1 flex-1 bg-zinc-800"
                    />
                    <span className="w-9 text-right font-mono text-xs text-zinc-400">
                      {`${semesterEntry.percentage}%`}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {semesterEntry.subjects.map((item) => {
                    const bundle = resources.bundlesBySlug.get(
                      item.subject.slug,
                    );
                    if (!bundle) {
                      return null;
                    }

                    return (
                      <SubjectProgressTile
                        key={item.subject.id}
                        item={item}
                        bundle={bundle}
                        codePrefix={theme.codePrefix}
                        semesterNumber={semesterEntry.semester.number}
                      />
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseProgressDashboard;
