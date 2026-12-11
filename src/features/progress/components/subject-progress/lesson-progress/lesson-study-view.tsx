"use client";

import { useCourseWorkspace } from "@/features/progress/components/workspace/course-workspace-context";
import LessonNotesPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-notes-panel";
import LessonPlaylistPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-panel";
import LessonProgressBreadcrumb from "@/features/progress/components/subject-progress/lesson-progress/lesson-progress-breadcrumb";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { VideoPlayer } from "@/shared/components/common/video-player";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  GitBranch,
  Layers,
  ListVideo,
  Maximize2,
  Minimize2,
  NotebookPen,
  PanelLeft,
  PanelRight,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

interface LessonStudyViewProps {
  course: Course;
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
}

type StudyTab = "playlist" | "overview" | "books" | "notes";

export const LessonStudyView = ({
  course,
  subject,
  lessons,
  currentLesson,
}: LessonStudyViewProps) => {
  const router = useRouter();
  const {
    isSidebarOpen,
    isFocusMode,
    toggleSidebar,
    setMobileDrawerOpen,
    toggleFocusMode,
  } = useCourseWorkspace();

  const { progress, toggleUserLessonProgress, isLoading } =
    useUserLessonProgress();

  const [isPlaylistOpen, setIsPlaylistOpen] = useState(true);
  const [desktopTab, setDesktopTab] = useState<Exclude<StudyTab, "playlist">>(
    "overview",
  );
  const [mobileTab, setMobileTab] = useState<StudyTab>("playlist");

  const orderedLessons = useMemo(
    () => [...lessons].sort((a, b) => a.number - b.number),
    [lessons],
  );

  const currentIndex = useMemo(
    () => orderedLessons.findIndex((item) => item.id === currentLesson.id),
    [orderedLessons, currentLesson.id],
  );

  const previousLesson =
    currentIndex > 0 ? orderedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < orderedLessons.length - 1
      ? orderedLessons[currentIndex + 1]
      : null;

  const completedLessonIds = useMemo(
    () => new Set(progress.lessons),
    [progress.lessons],
  );

  const isCurrentCompleted = completedLessonIds.has(currentLesson.id);

  const subjectProgress = useMemo(
    () => computeSubjectProgressFromLessons(orderedLessons, completedLessonIds),
    [orderedLessons, completedLessonIds],
  );

  const prerequisiteLinks = useMemo(() => {
    const byId = new Map<
      string,
      { semesterNumber: number; subject: Subject }
    >();
    for (const semester of course.semesters) {
      for (const item of semester.subjects) {
        byId.set(item.id, { semesterNumber: semester.number, subject: item });
      }
    }

    return subject.prerequisites.map((prereq) => ({
      ...prereq,
      resolved: byId.get(prereq.id) ?? null,
    }));
  }, [course.semesters, subject.prerequisites]);

  const handleCompleteAndAdvance = async () => {
    if (isLoading) {
      return;
    }
    if (!isCurrentCompleted) {
      await toggleUserLessonProgress(currentLesson.id);
    }
    if (nextLesson) {
      router.push(
        routes.myCourseLesson(
          nextLesson.info.course.slug,
          nextLesson.info.semester.number,
          nextLesson.info.subject.number,
          nextLesson.number,
        ),
      );
    }
  };

  const showRightRail = isPlaylistOpen && !isFocusMode;

  const studyTabs: Array<{
    id: Exclude<StudyTab, "playlist">;
    label: string;
    mobileLabel?: string;
    icon: typeof Layers;
    badge?: string;
  }> = [
    {
      id: "overview",
      label: "Sobre a disciplina",
      mobileLabel: "Disciplina",
      icon: Layers,
    },
    {
      id: "books",
      label: "Bibliografia",
      icon: BookOpen,
      badge: subject.books.length > 0 ? String(subject.books.length) : undefined,
    },
    { id: "notes", label: "Anotações", icon: NotebookPen },
  ];

  const renderStudyTabBody = (tab: Exclude<StudyTab, "playlist">) => {
    if (tab === "books") {
      if (subject.books.length === 0) {
        return (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-card px-5 py-8 text-center">
            <BookOpen className="mx-auto mb-2.5 h-6 w-6 text-zinc-500" />
            <p className="text-sm font-medium text-zinc-200">
              Nenhum livro indicado para esta disciplina
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Acompanhe as videoaulas acima e registre seus resumos na aba Anotações.
            </p>
          </div>
        );
      }

      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {subject.books.map((book) => (
            <a
              key={book.id}
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-3 rounded-xl border border-zinc-800 bg-card p-4 transition-colors hover:border-blue-400/50 hover:bg-zinc-900"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-blue-400">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium leading-snug text-zinc-100 group-hover:text-white">
                    {book.name}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    {book.url.replace(/^https?:\/\//, "")}
                  </p>
                </div>
              </div>
              <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-blue-400" />
            </a>
          ))}
        </div>
      );
    }

    if (tab === "notes") {
      return (
        <LessonNotesPanel
          key={currentLesson.id}
          lessonId={currentLesson.id}
          lessonName={currentLesson.name}
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-zinc-800 bg-card p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-zinc-100">
                {subject.name}
              </h3>
              <p className="text-xs text-zinc-400">
                {`Etapa ${subject.info.semester.number} de ${course.name} · ${subject.lessons} aulas · ${formatDuration(subject.lessonsDurationSeconds)} no total`}
              </p>
            </div>
            <Link
              href={routes.myCourseSemester(
                course.slug,
                subject.info.semester.number,
              )}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <span>Ver todas da Etapa</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Progresso na disciplina</span>
              <span className="font-medium tabular-nums text-zinc-200">
                {`${subjectProgress.completed} de ${subjectProgress.total} aulas (${subjectProgress.percentage}%)`}
              </span>
            </div>
            <Progress
              value={subjectProgress.percentage}
              className="h-1.5 bg-zinc-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-800 bg-card p-4">
            <h4 className="text-xs font-semibold text-zinc-300">
              Pré-requisitos recomendados
            </h4>
            {prerequisiteLinks.length === 0 ? (
              <p className="mt-2 text-xs text-zinc-400">
                Disciplina sem pré-requisitos formais neste currículo.
              </p>
            ) : (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {prerequisiteLinks.map((prereq) =>
                  prereq.resolved ? (
                    <Link
                      key={prereq.id}
                      href={routes.myCourseSubject(
                        course.slug,
                        prereq.resolved.semesterNumber,
                        prereq.resolved.subject.number,
                      )}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-blue-400/50 hover:text-white"
                    >
                      <span>{prereq.name}</span>
                      <span className="text-[11px] text-zinc-400">
                        {`E${prereq.resolved.semesterNumber}`}
                      </span>
                    </Link>
                  ) : (
                    <span
                      key={prereq.id}
                      className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300"
                    >
                      {prereq.name}
                    </span>
                  ),
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-card p-4">
            <div>
              <h4 className="text-xs font-semibold text-zinc-300">
                Mapa completo do curso
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Visualize como esta disciplina desbloqueia as próximas matérias da trilha.
              </p>
            </div>
            <Link
              href={routes.curriculum(course.slug)}
              className="mt-3 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-ubl-green transition-colors hover:text-emerald-300"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Abrir grafo curricular</span>
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:overflow-y-auto">
        <div className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-zinc-800 bg-background/95 px-3 backdrop-blur-md sm:px-5">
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
              aria-pressed={isSidebarOpen && !isFocusMode}
              className="hidden cursor-pointer gap-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white lg:inline-flex"
            >
              <PanelLeft className="h-4 w-4" />
              <span>
                {isSidebarOpen && !isFocusMode ? "Recolher trilha" : "Trilha"}
              </span>
            </Button>

            <div className="hidden h-4 w-px bg-zinc-800 lg:block" />

            <LessonProgressBreadcrumb lesson={currentLesson} />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleFocusMode}
              aria-pressed={isFocusMode}
              className={cn(
                "cursor-pointer gap-1.5 text-xs",
                isFocusMode
                  ? "bg-blue-500/15 text-blue-300 hover:bg-blue-500/20"
                  : "text-zinc-300 hover:bg-zinc-800 hover:text-white",
              )}
            >
              {isFocusMode ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair do foco</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Modo foco</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                if (isFocusMode) {
                  toggleFocusMode();
                  setIsPlaylistOpen(true);
                } else {
                  setIsPlaylistOpen((prev) => !prev);
                }
              }}
              aria-pressed={showRightRail}
              className="hidden cursor-pointer gap-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white lg:inline-flex"
            >
              <PanelRight className="h-4 w-4" />
              <span>{showRightRail ? "Ocultar aulas" : "Aulas"}</span>
            </Button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-4 sm:px-6 sm:py-5">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
            <VideoPlayer key={currentLesson.id} url={currentLesson.embedUrl} />
          </div>

          <div className="space-y-4 border-b border-zinc-800 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-medium tabular-nums">
                <ListVideo className="h-3.5 w-3.5 text-blue-400" />
                <span>{`Aula ${currentLesson.number} de ${orderedLessons.length}`}</span>
              </span>

              {currentLesson.durationSeconds ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 tabular-nums text-zinc-300">
                  <Clock3 className="h-3.5 w-3.5 text-zinc-400" />
                  <span>{formatDuration(currentLesson.durationSeconds)}</span>
                </span>
              ) : null}

              {isCurrentCompleted ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-ubl-green/40 bg-ubl-green/15 px-2.5 py-1 font-medium text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Concluída</span>
                </span>
              ) : null}
            </div>

            <h1 className="text-xl font-semibold leading-snug tracking-tight text-zinc-50 sm:text-2xl">
              {currentLesson.name}
            </h1>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                {previousLesson ? (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
                  >
                    <Link
                      href={routes.myCourseLesson(
                        previousLesson.info.course.slug,
                        previousLesson.info.semester.number,
                        previousLesson.info.subject.number,
                        previousLesson.number,
                      )}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Aula anterior</span>
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled
                    className="border-zinc-800 bg-zinc-900/50 text-zinc-500"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Aula anterior</span>
                  </Button>
                )}

                {nextLesson ? (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
                  >
                    <Link
                      href={routes.myCourseLesson(
                        nextLesson.info.course.slug,
                        nextLesson.info.semester.number,
                        nextLesson.info.subject.number,
                        nextLesson.number,
                      )}
                    >
                      <span>Próxima aula</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled
                    className="border-zinc-800 bg-zinc-900/50 text-zinc-500"
                  >
                    <span>Próxima aula</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isLoading}
                  onClick={() => void toggleUserLessonProgress(currentLesson.id)}
                  className={cn(
                    "cursor-pointer",
                    isCurrentCompleted
                      ? "border-ubl-green/50 bg-ubl-green/15 text-emerald-300 hover:bg-ubl-green/25"
                      : "border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800",
                  )}
                >
                  <Check className="h-4 w-4" />
                  <span>
                    {isCurrentCompleted
                      ? "Aula concluída"
                      : "Marcar como concluída"}
                  </span>
                </Button>

                {nextLesson ? (
                  <Button
                    type="button"
                    size="sm"
                    disabled={isLoading}
                    onClick={() => void handleCompleteAndAdvance()}
                    className="cursor-pointer bg-ubl-green font-semibold text-white hover:bg-ubl-green/90"
                  >
                    <span>
                      {isCurrentCompleted
                        ? "Avançar para próxima"
                        : "Concluir e avançar"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <section aria-label="Conteúdo complementar da aula" className="pb-6">
            <div
              role="tablist"
              aria-label="Seções da aula"
              className="mb-4 flex items-center gap-1 overflow-x-auto border-b border-zinc-800 pb-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === "playlist"}
                onClick={() => setMobileTab("playlist")}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors lg:hidden",
                  mobileTab === "playlist"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200",
                )}
              >
                <ListVideo className="h-3.5 w-3.5" />
                <span>Aulas</span>
                <span className="rounded bg-zinc-700/70 px-1.5 py-0.5 text-[10px] tabular-nums">
                  {orderedLessons.length}
                </span>
              </button>

              {studyTabs.map((tab) => {
                const Icon = tab.icon;
                const isSelectedDesktop = desktopTab === tab.id;
                const isSelectedMobile = mobileTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelectedDesktop}
                    onClick={() => {
                      setDesktopTab(tab.id);
                      setMobileTab(tab.id);
                    }}
                    className={cn(
                      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                      isSelectedMobile
                        ? "bg-zinc-800 text-white lg:bg-transparent lg:text-zinc-400"
                        : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200",
                      isSelectedDesktop && "lg:bg-zinc-800 lg:text-white",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.mobileLabel ? (
                      <>
                        <span className="sm:hidden">{tab.mobileLabel}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                      </>
                    ) : (
                      <span>{tab.label}</span>
                    )}
                    {tab.badge ? (
                      <span className="rounded bg-zinc-700/70 px-1.5 py-0.5 text-[10px] tabular-nums">
                        {tab.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="lg:hidden">
              {mobileTab === "playlist" ? (
                <LessonPlaylistPanel
                  currentLesson={currentLesson}
                  lessons={orderedLessons}
                  completedLessonIds={completedLessonIds}
                  isLoading={isLoading}
                  onToggleLessonProgress={(lessonId) => {
                    void toggleUserLessonProgress(lessonId);
                  }}
                  className="max-h-[32rem] overflow-hidden rounded-xl border border-zinc-800"
                />
              ) : (
                renderStudyTabBody(mobileTab)
              )}
            </div>

            <div className="hidden lg:block">
              {renderStudyTabBody(desktopTab)}
            </div>
          </section>
        </div>
      </div>

      <aside
        aria-label="Playlist de aulas"
        className={cn(
          "hidden shrink-0 transition-[width] duration-150 ease-out lg:flex",
          showRightRail
            ? "w-80 border-l border-zinc-800 xl:w-88"
            : "w-0 overflow-hidden border-l-0",
        )}
      >
        <LessonPlaylistPanel
          currentLesson={currentLesson}
          lessons={orderedLessons}
          completedLessonIds={completedLessonIds}
          isLoading={isLoading}
          onToggleLessonProgress={(lessonId) => {
            void toggleUserLessonProgress(lessonId);
          }}
          className="h-full w-80 xl:w-88"
        />
      </aside>
    </div>
  );
};

export default LessonStudyView;
