"use client";

import SubjectProgressList from "@/features/progress/components/courses-progress/subject-progress/subject-progress-list";
import { useCourseWorkspace } from "@/features/progress/components/workspace/course-workspace-context";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import {
  computeSemesterProgress,
  findNextSubjectInSemester,
} from "@/features/progress/lib/course-progress-summary";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Semester } from "@/shared/types/course/semester.interface";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListVideo,
  PanelLeft,
  Play,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface CourseProgressProps {
  semester: Semester;
  semesters: Semester[];
}

export const CourseProgress = ({
  semester,
  semesters,
}: CourseProgressProps) => {
  const { isSidebarOpen, toggleSidebar, setMobileDrawerOpen } =
    useCourseWorkspace();
  const { getSubjectLessonProgress } = useUserSubjectLessonProgress();

  const orderedSemesters = useMemo(
    () => [...semesters].sort((a, b) => a.number - b.number),
    [semesters],
  );

  const currentIndex = orderedSemesters.findIndex(
    (item) => item.number === semester.number,
  );
  const previousSemester =
    currentIndex > 0 ? orderedSemesters[currentIndex - 1] : null;
  const nextSemester =
    currentIndex >= 0 && currentIndex < orderedSemesters.length - 1
      ? orderedSemesters[currentIndex + 1]
      : null;

  const semesterMetrics = useMemo(
    () => computeSemesterProgress(semester, getSubjectLessonProgress),
    [semester, getSubjectLessonProgress],
  );

  const resumeSubject = useMemo(
    () => findNextSubjectInSemester(semester, getSubjectLessonProgress),
    [semester, getSubjectLessonProgress],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
      <div className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-zinc-800 bg-background/95 px-3 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Abrir navegação do curso"
            className="cursor-pointer text-zinc-300 hover:bg-zinc-800 hover:text-white lg:hidden"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            aria-pressed={isSidebarOpen}
            className="hidden cursor-pointer gap-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white lg:inline-flex"
          >
            <PanelLeft className="h-4 w-4" />
            <span>{isSidebarOpen ? "Recolher trilha" : "Trilha"}</span>
          </Button>

          <div className="hidden h-4 w-px bg-zinc-800 lg:block" />

          <Breadcrumb className="min-w-0">
            <BreadcrumbList className="min-w-0 flex-nowrap text-xs text-zinc-400 sm:text-sm">
              <BreadcrumbItem className="hidden sm:inline-flex shrink-0">
                <BreadcrumbLink asChild>
                  <Link
                    href={routes.myCourse()}
                    className="transition-colors hover:text-zinc-100"
                  >
                    Meu Curso
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:inline-flex shrink-0">
                <ChevronRight size={14} />
              </BreadcrumbSeparator>
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbLink asChild>
                  <Link
                    href={routes.myCourse(semester.info.course.slug)}
                    className="block truncate transition-colors hover:text-zinc-100"
                  >
                    {semester.info.course.name}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="shrink-0">
                <ChevronRight size={14} />
              </BreadcrumbSeparator>
              <BreadcrumbItem className="shrink-0">
                <BreadcrumbPage className="font-medium text-zinc-200">
                  {`Etapa ${semester.number}`}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {previousSemester ? (
            <Button
              asChild
              variant="ghost"
              size="xs"
              aria-label={`Ir para Etapa ${previousSemester.number}`}
              className="text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              <Link
                href={routes.myCourseSemester(
                  semester.info.course.slug,
                  previousSemester.number,
                )}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="sm:hidden">{`E${previousSemester.number}`}</span>
                <span className="hidden sm:inline">
                  {`Etapa ${previousSemester.number}`}
                </span>
              </Link>
            </Button>
          ) : null}

          {nextSemester ? (
            <Button
              asChild
              variant="ghost"
              size="xs"
              aria-label={`Ir para Etapa ${nextSemester.number}`}
              className="text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              <Link
                href={routes.myCourseSemester(
                  semester.info.course.slug,
                  nextSemester.number,
                )}
              >
                <span className="sm:hidden">{`E${nextSemester.number}`}</span>
                <span className="hidden sm:inline">
                  {`Etapa ${nextSemester.number}`}
                </span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6 sm:px-8 sm:py-8">
        <section className="space-y-6 rounded-2xl border border-zinc-800 bg-card p-5 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
                {`Etapa ${semester.number} — ${semester.info.course.name}`}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-300 sm:text-sm">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <ListVideo className="h-4 w-4 text-blue-400" />
                  <span>
                    {`${semesterMetrics.completedLessons} de ${semesterMetrics.totalLessons} aulas concluídas`}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums text-zinc-400">
                  <Clock3 className="h-4 w-4 text-zinc-400" />
                  <span>{formatDuration(semester.subjectsDurationSeconds)}</span>
                </span>
              </div>
            </div>

            {resumeSubject ? (
              <Button
                asChild
                className="shrink-0 bg-ubl-green font-semibold text-white hover:bg-ubl-green/90"
              >
                <Link
                  href={routes.myCourseSubject(
                    semester.info.course.slug,
                    semester.number,
                    resumeSubject.number,
                  )}
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span className="max-w-60 truncate sm:max-w-xs">
                    {semesterMetrics.completedLessons > 0
                      ? `Continuar: ${resumeSubject.name}`
                      : `Começar: ${resumeSubject.name}`}
                  </span>
                </Link>
              </Button>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">
                {`${semesterMetrics.completedSubjects} de ${semesterMetrics.totalSubjects} disciplinas concluídas nesta etapa`}
              </span>
              <span className="font-semibold tabular-nums text-zinc-100">
                {`${semesterMetrics.percentage}%`}
              </span>
            </div>
            <Progress
              value={semesterMetrics.percentage}
              className="h-2 bg-zinc-800"
            />
          </div>

          <nav
            aria-label="Etapas do curso"
            className="flex items-center gap-1.5 overflow-x-auto pt-1"
          >
            {orderedSemesters.map((item) => {
              const isActive = item.number === semester.number;
              return (
                <Link
                  key={item.id}
                  href={routes.myCourseSemester(
                    semester.info.course.slug,
                    item.number,
                  )}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "border-blue-400/60 bg-blue-500/15 text-zinc-50"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100",
                  )}
                >
                  {`Etapa ${item.number}`}
                </Link>
              );
            })}
          </nav>
        </section>

        <section aria-labelledby="disciplinas-etapa" className="space-y-4 pb-8">
          <div className="flex items-baseline justify-between">
            <h2
              id="disciplinas-etapa"
              className="text-lg font-semibold tracking-tight text-zinc-100"
            >
              {`Disciplinas (${semester.subjects.length})`}
            </h2>
          </div>

          <SubjectProgressList subjects={semester.subjects} />
        </section>
      </div>
    </div>
  );
};

export default CourseProgress;
