"use client";

import SubjectProgressSidebarItem from "@/features/progress/components/subject-progress/subject-progress-sidebar-item";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { Progress } from "@/shared/components/ui/progress";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { PanelRightClose, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

interface LessonPlaylistPanelProps {
  currentLesson: Lesson;
  lessons: Lesson[];
  completedLessonIds: ReadonlySet<string>;
  isLoading: boolean;
  onToggleLessonProgress: (lessonId: string) => void;
  onCollapseDesktop?: () => void;
  className?: string;
}

export const LessonPlaylistPanel = ({
  currentLesson,
  lessons,
  completedLessonIds,
  isLoading,
  onToggleLessonProgress,
  onCollapseDesktop,
  className,
}: LessonPlaylistPanelProps) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyPending, setOnlyPending] = useState(false);

  const subjectProgress = useMemo(
    () => computeSubjectProgressFromLessons(lessons, completedLessonIds),
    [lessons, completedLessonIds],
  );

  const filteredLessons = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return lessons.filter((lesson) => {
      if (onlyPending && completedLessonIds.has(lesson.id)) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        lesson.name.toLowerCase().includes(normalizedQuery) ||
        String(lesson.number).includes(normalizedQuery)
      );
    });
  }, [lessons, searchQuery, onlyPending, completedLessonIds]);

  return (
    <div className={cn("flex min-h-0 flex-col bg-sidebar", className)}>
      <div className="shrink-0 space-y-3 border-b border-zinc-800 px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold tracking-tight text-zinc-100">
            Aulas da disciplina
          </h3>
          <div className="flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-4 w-16 rounded-sm bg-zinc-300/25" />
            ) : (
              <span className="text-xs font-semibold tabular-nums text-zinc-200">
                {`${subjectProgress.completed} / ${subjectProgress.total}`}
              </span>
            )}
            {onCollapseDesktop ? (
              <button
                type="button"
                onClick={onCollapseDesktop}
                aria-label="Ocultar aulas"
                title="Ocultar aulas"
                className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white lg:inline-flex"
              >
                <PanelRightClose className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <Progress
          value={subjectProgress.percentage}
          className="h-1.5 bg-zinc-800"
        />

        <div className="flex items-center gap-2 pt-0.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar aula..."
              aria-label="Buscar aula na playlist"
              className="h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 pl-8 pr-7 text-xs text-zinc-100 placeholder:text-zinc-400 focus:border-blue-400/60 focus:outline-none focus:ring-1 focus:ring-blue-400/40"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <button
            type="button"
            aria-pressed={onlyPending}
            onClick={() => setOnlyPending((prev) => !prev)}
            className={cn(
              "h-8 shrink-0 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors",
              onlyPending
                ? "border-blue-400/60 bg-blue-500/15 text-blue-200"
                : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white",
            )}
          >
            Pendentes
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {filteredLessons.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-800 px-4 py-8 text-center">
            <p className="text-xs font-medium text-zinc-200">
              {onlyPending && !searchQuery
                ? "Todas as aulas desta disciplina estão concluídas."
                : "Nenhuma aula encontrada para esse filtro."}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setOnlyPending(false);
              }}
              className="cursor-pointer text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <ul className="space-y-2">
            {filteredLessons.map((lesson) => (
              <SubjectProgressSidebarItem
                key={lesson.id}
                lesson={lesson}
                isSelected={currentLesson.number === lesson.number}
                isCompleted={completedLessonIds.has(lesson.id)}
                isToggleDisabled={isLoading}
                onSelect={(nextLesson) => {
                  router.push(
                    routes.myCourseLesson(
                      nextLesson.info.course.slug,
                      nextLesson.info.semester.number,
                      nextLesson.info.subject.number,
                      nextLesson.number,
                    ),
                  );
                }}
                onToggleUserLessonProgress={(lessonId) => {
                  onToggleLessonProgress(lessonId);
                }}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default LessonPlaylistPanel;
