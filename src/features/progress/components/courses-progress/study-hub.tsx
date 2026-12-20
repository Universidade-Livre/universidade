"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { summarizeCourse } from "@/features/courses/lib/catalog";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { computeCourseProgress } from "@/features/progress/lib/course-progress-summary";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { authClient } from "@/shared/lib/auth-client";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import {
  ArrowRight,
  Binary,
  BookOpen,
  Calculator,
  Clock3,
  GitBranch,
  Info,
  Layers,
  Play,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface StudyHubProps {
  courses: Course[];
}

const getCourseIcon = (slug: string) => {
  switch (slug) {
    case "ciencia-da-computacao":
      return Binary;
    case "matematica":
      return Calculator;
    default:
      return BookOpen;
  }
};

export const StudyHub = ({ courses }: StudyHubProps) => {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const userName = session?.user?.name?.trim() ?? null;
  const isAuthenticated = Boolean(session?.user);

  const {
    subjects: activeSubjects,
    getSubjectLessonProgress,
    getSubjectResumeLessonId,
    isLoading,
  } = useUserSubjectLessonProgress();

  const recentSubjectItems = useMemo(() => {
    const items: Array<{
      subject: Course["semesters"][number]["subjects"][number];
      progress: ReturnType<typeof getSubjectLessonProgress>;
    }> = [];

    for (const subject of activeSubjects) {
      const prog = getSubjectLessonProgress(subject.id, subject.lessons);
      if (prog.completed > 0 && prog.completed < prog.total) {
        items.push({ subject, progress: prog });
        if (items.length === 3) {
          break;
        }
      }
    }

    return items;
  }, [activeSubjects, getSubjectLessonProgress]);

  const courseSummaries = useMemo(
    () =>
      courses.map((course) => ({
        course,
        summary: summarizeCourse(course),
      })),
    [courses],
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
            {isAuthenticated && userName
              ? `Área de estudos de ${userName}`
              : "Sua área de estudos"}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Escolha uma trilha de formação, acompanhe seu progresso por etapa e retome suas videoaulas.
          </p>
        </div>

        {!isSessionPending && !isAuthenticated ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-card px-4 py-2.5 text-xs text-zinc-300">
            <Info className="h-4 w-4 shrink-0 text-blue-400" />
            <span>Progresso salvo localmente neste navegador.</span>
            <Link
              href={routes.login()}
              className="font-semibold text-blue-400 transition-colors hover:text-blue-300"
            >
              Entrar para sincronizar
            </Link>
          </div>
        ) : null}
      </header>

      {!isLoading && recentSubjectItems.length > 0 ? (
        <section aria-labelledby="retomar-estudos" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="retomar-estudos"
              className="text-base font-semibold tracking-tight text-zinc-100 sm:text-lg"
            >
              Continuar de onde parou
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {recentSubjectItems.map(({ subject, progress }) => {

              const targetLessonId = getSubjectResumeLessonId(subject);
              const primaryTrack = subject.tracks[0];
              const trackHeader =
                subject.tracks.length > 1
                  ? subject.tracks
                      .map(
                        (track) =>
                          track.course.alternativeName || track.course.name,
                      )
                      .join(" · ")
                  : primaryTrack
                    ? primaryTrack.course.alternativeName ||
                      primaryTrack.course.name
                    : subject.category ?? "Curso livre";

              return (
                <Link
                  key={subject.id}
                  href={
                    targetLessonId
                      ? routes.lesson(targetLessonId)
                      : routes.subject(subject.slug)
                  }
                  prefetch={false}
                  className="group flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-card p-4 transition-colors hover:border-blue-400/50 hover:bg-zinc-900"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                      <span className="truncate">{trackHeader}</span>
                      {subject.tracks.length === 1 && primaryTrack ? (
                        <span className="shrink-0 tabular-nums text-zinc-400">
                          {`Etapa ${primaryTrack.semester.number}`}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100 group-hover:text-white">
                      {subject.name}
                    </h3>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="tabular-nums text-zinc-400">
                        {`${progress.completed}/${progress.total} aulas`}
                      </span>
                      <span className="font-medium tabular-nums text-blue-400">
                        {`${progress.percentage}%`}
                      </span>
                    </div>
                    <Progress
                      value={progress.percentage}
                      className="h-1.5 bg-zinc-800"
                    />
                    <div className="flex items-center justify-end pt-1 text-xs font-medium text-blue-400 group-hover:text-blue-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Play className="h-3 w-3 fill-current" />
                        <span>Retomar</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="trilhas-estudo" className="space-y-4">
        <h2
          id="trilhas-estudo"
          className="text-base font-semibold tracking-tight text-zinc-100 sm:text-lg"
        >
          Trilhas de estudo
        </h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {courseSummaries.map(({ course, summary }) => {
            const metrics = computeCourseProgress(
              course,
              getSubjectLessonProgress,
            );
            const theme = getCourseVisualTheme(course.slug);
            const Icon = getCourseIcon(course.slug);
            const hasStarted = metrics.completedLessons > 0;

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800 bg-card p-6 transition-colors hover:border-zinc-700"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={cn(
                          "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-700/80 bg-zinc-900",
                          theme.accentText,
                        )}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xl font-semibold tracking-tight text-zinc-50">
                          {course.name}
                        </h3>
                        <p className="mt-0.5 text-xs tabular-nums text-zinc-400">
                          {`${summary.semestersCount} etapas · ${summary.subjectsCount} disciplinas · ${summary.lessonsCount} aulas`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-zinc-300">
                    {theme.tagline}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="tabular-nums text-zinc-300">
                        {formatDuration(summary.totalDurationSeconds)}
                      </span>
                      <span>em vídeo</span>
                    </span>
                    {summary.booksCount > 0 ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-zinc-400" />
                        <span className="tabular-nums text-zinc-300">
                          {summary.booksCount}
                        </span>
                        <span>
                          {summary.booksCount === 1
                            ? "livro indicado"
                            : "livros indicados"}
                        </span>
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-4 border-t border-zinc-800 pt-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">
                        {hasStarted
                          ? `${metrics.completedLessons} de ${metrics.totalLessons} aulas concluídas`
                          : "Nenhuma aula concluída ainda"}
                      </span>
                      <span className="font-medium tabular-nums text-zinc-200">
                        {`${metrics.percentage}%`}
                      </span>
                    </div>
                    <Progress
                      value={metrics.percentage}
                      className="h-1.5 bg-zinc-800"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={routes.curriculum(course.slug)}
                      prefetch={false}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition-colors hover:text-white"
                    >
                      <GitBranch className="h-3.5 w-3.5 text-ubl-green" />
                      <span>Ver grade e pré-requisitos</span>
                    </Link>

                    <Button
                      asChild
                      size="sm"
                      className={cn("font-semibold", theme.buttonPrimary)}
                    >
                      <Link href={routes.myCourse(course.slug)} prefetch={false}>
                        <span>
                          {hasStarted ? "Continuar trilha" : "Acessar trilha"}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default StudyHub;
