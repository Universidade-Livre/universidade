"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { summarizeCourse } from "@/features/courses/lib/catalog";
import { aggregateCourseResources } from "@/features/learning/lib/subject-resources";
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
  Binary,
  BookOpen,
  BrainCircuit,
  Calculator,
  ChevronRight,
  Clock3,
  FlaskConical,
  GitBranch,
  Info,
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
    case "inteligencia-artificial":
      return BrainCircuit;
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

  const courseEntries = useMemo(
    () =>
      courses.map((course) => ({
        course,
        summary: summarizeCourse(course),
        resources: aggregateCourseResources(course),
      })),
    [courses],
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-9 sm:px-8 sm:py-11 lg:px-10">
      <header className="flex flex-col gap-4 border-b border-zinc-800/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-400">
            Universidade Brasileira Livre · Formações Abertas
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
            {isAuthenticated && userName
              ? `Portal de estudos de ${userName}`
              : "Portal de estudos"}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
            Escolha uma formação integrada em Computação, Matemática ou Inteligência Artificial. Disciplinas compartilhadas sincronizam seu progresso automaticamente.
          </p>
        </div>

        {!isSessionPending && !isAuthenticated && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-xs text-zinc-300">
            <Info className="h-4 w-4 shrink-0 text-zinc-400" />
            <span>Progresso salvo localmente neste navegador.</span>
            <Link
              href={routes.login()}
              className="font-semibold text-zinc-100 underline-offset-4 hover:underline"
            >
              Entrar para sincronizar
            </Link>
          </div>
        )}
      </header>

      {!isLoading && recentSubjectItems.length > 0 && (
        <section aria-labelledby="retomar-estudos" className="space-y-3.5">
          <h2
            id="retomar-estudos"
            className="text-sm font-semibold tracking-tight text-zinc-200 sm:text-base"
          >
            Disciplinas em andamento
          </h2>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {recentSubjectItems.map(({ subject, progress }) => {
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
                    : subject.category ?? "Disciplina livre";

              return (
                <Link
                  key={subject.id}
                  href={routes.subject(subject.slug)}
                  prefetch={false}
                  className="group flex flex-col justify-between gap-4 rounded-xl border border-zinc-800/90 bg-zinc-900/45 p-4 transition-colors hover:border-zinc-700 hover:bg-zinc-900/80"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                      <span className="truncate">{trackHeader}</span>
                      {subject.tracks.length === 1 && primaryTrack && (
                        <span className="shrink-0 font-mono">
                          {`Etapa ${primaryTrack.semester.number}`}
                        </span>
                      )}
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
                      <span className="font-mono font-medium text-zinc-200">
                        {`${progress.percentage}%`}
                      </span>
                    </div>
                    <Progress
                      value={progress.percentage}
                      className="h-1 bg-zinc-800"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="trilhas-estudo" className="space-y-4">
        <h2
          id="trilhas-estudo"
          className="text-sm font-semibold tracking-tight text-zinc-200 sm:text-base"
        >
          Formações acadêmicas abertas
        </h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {courseEntries.map(({ course, summary, resources }) => {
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
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/40 transition-colors hover:border-zinc-700"
              >
                <div>
                  <div className={cn("h-1 w-full", theme.accentBar)} />

                  <div className="space-y-5 p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950">
                          <Icon className={cn("h-5 w-5", theme.accentText)} />
                        </div>
                        <div>
                          <span className="font-mono text-[11px] text-zinc-500">
                            {`FORMAÇÃO · ${theme.codePrefix}`}
                          </span>
                          <h3 className="text-lg font-bold tracking-tight text-zinc-50">
                            {course.name}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-400">
                      {course.description || theme.tagline}
                    </p>

                    <dl className="grid grid-cols-2 gap-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5 text-xs">
                      <div>
                        <dt className="text-zinc-500">Estrutura</dt>
                        <dd className="mt-0.5 font-mono font-medium text-zinc-200">
                          {`${summary.semestersCount} etapas · ${summary.subjectsCount} disc.`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-zinc-500">Aulas</dt>
                        <dd className="mt-0.5 font-mono font-medium text-zinc-200">
                          {`${summary.lessonsCount} unidades`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-zinc-500">Prática</dt>
                        <dd className="mt-0.5 font-mono font-medium text-zinc-200">
                          {`${resources.allLabs.length} labs · ${resources.allQuestions.length} questões`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-zinc-500">Biblioteca</dt>
                        <dd className="mt-0.5 font-mono font-medium text-zinc-200">
                          {`${resources.allDocuments.length} textos · ${resources.allBooks.length} livros`}
                        </dd>
                      </div>
                    </dl>

                    {summary.totalDurationSeconds > 0 && (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <Clock3 className="h-3.5 w-3.5" />
                        <span>
                          {`Carga horária estimada: ${formatDuration(summary.totalDurationSeconds)}`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 border-t border-zinc-800/80 p-6 pt-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">
                        {hasStarted
                          ? `${metrics.completedLessons} de ${metrics.totalLessons} aulas`
                          : "Não iniciado"}
                      </span>
                      <span className="font-mono font-medium text-zinc-200">
                        {`${metrics.percentage}%`}
                      </span>
                    </div>
                    <Progress
                      value={metrics.percentage}
                      className="h-1 bg-zinc-800"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-3 text-xs text-zinc-400">
                      <Link
                        href={routes.curriculum(course.slug)}
                        prefetch={false}
                        className="inline-flex items-center gap-1 transition-colors hover:text-zinc-100"
                      >
                        <GitBranch className="h-3.5 w-3.5 text-ubl-green" />
                        <span>Grade</span>
                      </Link>
                      <Link
                        href={routes.coursePractice(course.slug)}
                        prefetch={false}
                        className="inline-flex items-center gap-1 transition-colors hover:text-zinc-100"
                      >
                        <FlaskConical className="h-3.5 w-3.5 text-zinc-500" />
                        <span>Prática</span>
                      </Link>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      className={cn("h-8 font-medium", theme.buttonPrimary)}
                    >
                      <Link
                        href={routes.myCourse(course.slug)}
                        prefetch={false}
                        className="inline-flex items-center gap-1"
                      >
                        <span>
                          {hasStarted ? "Continuar curso" : "Acessar curso"}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5" />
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
