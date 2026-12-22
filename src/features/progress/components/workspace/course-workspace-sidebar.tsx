"use client";

import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { computeSemesterProgress } from "@/features/progress/lib/course-progress-summary";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FlaskConical,
  GitBranch,
  LayoutList,
  LogIn,
  MessagesSquare,
  PanelLeftClose,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const {
    isAuthenticated,
    isSessionPending,
    getSubjectLessonProgress,
  } = useUserSubjectLessonProgress();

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

  const navItems = [
    {
      href: routes.myCourse(course.slug),
      label: "Plano de estudos",
      icon: LayoutList,
      exact: true,
    },
    {
      href: routes.coursePractice(course.slug),
      label: "Labs e questões",
      icon: FlaskConical,
      exact: false,
    },
    {
      href: routes.courseLibrary(course.slug),
      label: "Biblioteca e leituras",
      icon: BookOpen,
      exact: false,
    },
    {
      href: routes.courseCommunity(course.slug),
      label: "Fórum do curso",
      icon: MessagesSquare,
      exact: false,
    },
  ] as const;

  return (
    <div className="flex h-full flex-col bg-zinc-950 text-zinc-100">
      <div className="shrink-0 space-y-3 border-b border-zinc-800/90 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={routes.myCourse()}
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Todas as formações</span>
          </Link>

          {onCollapseDesktop && (
            <button
              type="button"
              onClick={onCollapseDesktop}
              aria-label="Ocultar navegação lateral"
              title="Ocultar navegação lateral"
              className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white lg:inline-flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fechar navegação do curso"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-50">
          {course.name}
        </h2>

        <nav aria-label="Áreas do curso" className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-zinc-800/90 text-white"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200",
                )}
              >
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    isActive ? "text-ubl-green" : "text-zinc-500",
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <nav
        aria-label="Etapas e disciplinas"
        className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3"
      >
        <p className="mb-2 px-2 text-[11px] font-medium text-zinc-500">
          Etapas curriculares
        </p>

        <ul className="space-y-1">
          {semesterEntries.map(({ semester, metrics: semesterMetrics }) => {
            const isExpanded = isSemesterExpanded(semester.number);
            const isSemesterComplete =
              semesterMetrics.totalLessons > 0 &&
              semesterMetrics.completedLessons >= semesterMetrics.totalLessons;

            return (
              <li key={semester.id} className="rounded-lg">
                <div className="flex items-center gap-1 rounded-lg px-1.5 py-1 transition-colors hover:bg-zinc-900">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? `Recolher Etapa ${semester.number}`
                        : `Expandir Etapa ${semester.number}`
                    }
                    onClick={() => toggleSemester(semester.number, isExpanded)}
                    className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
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
                    <span className="truncate text-xs font-medium text-zinc-300">
                      {`Etapa ${semester.number}`}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-zinc-500">
                      {isSemesterComplete ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <span>
                          {`${semesterMetrics.completedSubjects}/${semesterMetrics.totalSubjects}`}
                        </span>
                      )}
                    </span>
                  </Link>
                </div>

                {isExpanded && (
                  <ul className="mt-0.5 space-y-0.5 pl-3">
                    {semester.subjects.map((subject) => {
                      const subjectProgress = getSubjectLessonProgress(
                        subject.id,
                        subject.lessons,
                      );
                      const isDone =
                        subjectProgress.total > 0 &&
                        subjectProgress.completed >= subjectProgress.total;

                      return (
                        <li key={subject.id}>
                          <Link
                            href={routes.subject(subject.slug)}
                            prefetch={false}
                            onClick={onNavigate}
                            title={subject.name}
                            className="group flex items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100"
                          >
                            <span className="mt-0.5 shrink-0">
                              {isDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : subjectProgress.completed > 0 ? (
                                <span className="inline-block h-3 w-3 rounded-full border-2 border-emerald-400 bg-emerald-400/20" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-zinc-700 group-hover:text-zinc-500" />
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="line-clamp-2 text-xs leading-snug">
                                  {subject.name}
                                </span>
                                <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                                  {`${subjectProgress.completed}/${subjectProgress.total}`}
                                </span>
                              </div>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 space-y-2 border-t border-zinc-800/90 p-3">
        <Link
          href={routes.curriculum(course.slug)}
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
        >
          <GitBranch className="h-3.5 w-3.5 text-ubl-green" />
          <span>Grafo de pré-requisitos</span>
        </Link>

        {!isSessionPending && !isAuthenticated && (
          <Link
            href={routes.login()}
            onClick={onNavigate}
            className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <span className="truncate">Entrar para sincronizar</span>
            <LogIn className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default CourseWorkspaceSidebar;
