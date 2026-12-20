"use client";

import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { computeSemesterProgress } from "@/features/progress/lib/course-progress-summary";
import { routes } from "@/shared/lib/routes";
import { Course } from "@/shared/types/course/course.interface";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  GitBranch,
  LogIn,
  PanelLeftClose,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";

interface CourseWorkspaceSidebarProps {
  course: Course;
  onNavigate?: () => void;
  onCollapseDesktop?: () => void;
  onCloseMobile?: () => void;
}

export const CourseWorkspaceSidebar = ({
  course,
  onNavigate,
  onCollapseDesktop,
  onCloseMobile,
}: CourseWorkspaceSidebarProps) => {
  const { isAuthenticated, isSessionPending } = useUserLessonProgress();
  const { getSubjectLessonProgress, getSubjectResumeLessonId } =
    useUserSubjectLessonProgress();

  const orderedSemesters = useMemo(
    () =>
      [...course.semesters]
        .sort((a, b) => a.number - b.number)
        .map((semester) => ({
          ...semester,
          subjects: [...semester.subjects].sort((a, b) => a.number - b.number),
        })),
    [course.semesters],
  );

  const [manualOverrides, setManualOverrides] = useState<
    Record<number, boolean>
  >({});

  const isSemesterExpanded = (semesterNumber: number): boolean => {
    const override = manualOverrides[semesterNumber];
    if (override !== undefined) {
      return override;
    }
    return orderedSemesters[0]?.number === semesterNumber;
  };

  const semesterEntries = useMemo(
    () =>
      orderedSemesters.map((semester) => ({
        semester,
        metrics: computeSemesterProgress(semester, getSubjectLessonProgress),
      })),
    [orderedSemesters, getSubjectLessonProgress],
  );

  const toggleSemester = useCallback(
    (semesterNumber: number, currentlyExpanded: boolean) => {
      setManualOverrides((prev) => ({
        ...prev,
        [semesterNumber]: !currentlyExpanded,
      }));
    },
    [],
  );

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="shrink-0 space-y-2.5 border-b border-zinc-800 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={routes.myCourse()}
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Todos os cursos</span>
          </Link>

          {onCollapseDesktop ? (
            <button
              type="button"
              onClick={onCollapseDesktop}
              aria-label="Ocultar trilha"
              title="Ocultar trilha"
              className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white lg:inline-flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          ) : null}

          {onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fechar navegação do curso"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <h2 className="truncate text-base font-semibold tracking-tight text-zinc-50">
          {course.name}
        </h2>
      </div>

      <nav
        aria-label="Grade recomendada do curso"
        className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3"
      >
        <ul className="space-y-1.5">
          {semesterEntries.map(({ semester, metrics: semesterMetrics }) => {
            const isExpanded = isSemesterExpanded(semester.number);
            const isSemesterComplete =
              semesterMetrics.totalLessons > 0 &&
              semesterMetrics.completedLessons >= semesterMetrics.totalLessons;

            return (
              <li key={semester.id} className="rounded-lg">
                <div className="flex items-center gap-1 rounded-lg px-1.5 py-1 transition-colors hover:bg-zinc-800/60">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? `Recolher Etapa ${semester.number}`
                        : `Expandir Etapa ${semester.number}`
                    }
                    onClick={() => toggleSemester(semester.number, isExpanded)}
                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <Link
                    href={routes.myCourse(course.slug, semester.number)}
                    prefetch={false}
                    onClick={onNavigate}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1 pr-1.5 text-left"
                  >
                    <span className="truncate text-xs font-semibold tracking-tight text-zinc-300">
                      {`Etapa ${semester.number}`}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums text-zinc-400">
                      {isSemesterComplete ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-ubl-green" />
                      ) : (
                        <span>
                          {`${semesterMetrics.completedSubjects}/${semesterMetrics.totalSubjects}`}
                        </span>
                      )}
                    </span>
                  </Link>
                </div>

                {isExpanded ? (
                  <ul className="mt-1 space-y-0.5 pl-3">
                    {semester.subjects.map((subject) => {
                      const subjectProgress = getSubjectLessonProgress(
                        subject.id,
                        subject.lessons,
                      );
                      const isDone =
                        subjectProgress.total > 0 &&
                        subjectProgress.completed >= subjectProgress.total;

                      const targetLessonId = getSubjectResumeLessonId(subject);

                      return (
                        <li key={subject.id}>
                          <Link
                            href={
                              targetLessonId
                                ? routes.lesson(targetLessonId)
                                : routes.subject(subject.slug)
                            }
                            prefetch={false}
                            onClick={onNavigate}
                            title={subject.name}
                            className="group flex items-start gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-zinc-300 transition-colors hover:border-zinc-800 hover:bg-zinc-900 hover:text-zinc-100"
                          >
                            <span className="mt-0.5 shrink-0">
                              {isDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-ubl-green" />
                              ) : subjectProgress.completed > 0 ? (
                                <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-ubl-green bg-ubl-green/20" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-400" />
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="line-clamp-2 text-[13px] font-medium leading-snug">
                                  {subject.name}
                                </span>
                                <span className="shrink-0 text-[11px] tabular-nums text-zinc-400">
                                  {`${subjectProgress.completed}/${subjectProgress.total}`}
                                </span>
                              </div>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 space-y-2 border-t border-zinc-800 p-3">
        <Link
          href={routes.curriculum(course.slug)}
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
        >
          <GitBranch className="h-3.5 w-3.5 text-ubl-green" />
          <span>Mapa de pré-requisitos</span>
        </Link>

        {!isSessionPending && !isAuthenticated ? (
          <Link
            href={routes.login()}
            onClick={onNavigate}
            className="flex items-center justify-between gap-2 rounded-lg border border-blue-400/40 bg-blue-400/10 px-3 py-2 text-xs text-blue-300 transition-colors hover:bg-blue-400/20"
          >
            <span className="truncate">Sincronizar progresso</span>
            <LogIn className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          </Link>
        ) : null}
      </div>
    </div>
  );
};

export default CourseWorkspaceSidebar;
