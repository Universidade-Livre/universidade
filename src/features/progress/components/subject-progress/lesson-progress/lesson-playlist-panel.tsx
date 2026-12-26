"use client";

import { LessonPlaylistHeader } from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-header";
import SubjectProgressSidebarItem from "@/features/progress/components/subject-progress/subject-progress-sidebar-item";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { useRouter } from "next/navigation";
import { memo, useCallback, useDeferredValue, useMemo, useState } from "react";

interface LessonPlaylistPanelProps {
  currentLesson: Lesson;
  lessons: Lesson[];
  completedLessonIds: ReadonlySet<string>;
  isLoading: boolean;
  onToggleLessonProgress: (lessonId: string) => void;
  onCollapseDesktop?: () => void;
  className?: string;
}

export const LessonPlaylistPanel = memo(
  ({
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
    const deferredSearchQuery = useDeferredValue(searchQuery);
    const [onlyPending, setOnlyPending] = useState(false);

    const handleSelectLesson = useCallback(
      (nextLesson: Lesson) => {
        router.push(routes.lesson(nextLesson.id));
      },
      [router],
    );

    const handleClearSearch = useCallback(() => {
      setSearchQuery("");
    }, []);

    const handleToggleOnlyPending = useCallback(() => {
      setOnlyPending((prev) => !prev);
    }, []);

    const handleClearFilters = useCallback(() => {
      setSearchQuery("");
      setOnlyPending(false);
    }, []);

    const subjectProgress = useMemo(
      () => computeSubjectProgressFromLessons(lessons, completedLessonIds),
      [lessons, completedLessonIds],
    );

    const filteredLessons = useMemo(() => {
      const normalizedQuery = deferredSearchQuery.trim().toLowerCase();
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
    }, [lessons, deferredSearchQuery, onlyPending, completedLessonIds]);

    return (
      <div className={cn("flex min-h-0 flex-col bg-sidebar", className)}>
        <LessonPlaylistHeader
          completed={subjectProgress.completed}
          total={subjectProgress.total}
          percentage={subjectProgress.percentage}
          isLoading={isLoading}
          searchQuery={searchQuery}
          onlyPending={onlyPending}
          onSearchChange={setSearchQuery}
          onClearSearch={handleClearSearch}
          onToggleOnlyPending={handleToggleOnlyPending}
          onCollapseDesktop={onCollapseDesktop}
        />

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
          {filteredLessons.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-card px-4 py-8 text-center">
              <p className="text-xs font-medium text-foreground">
                {onlyPending && !searchQuery
                  ? "Todas as aulas desta disciplina estão concluídas."
                  : "Nenhuma aula encontrada para esse filtro."}
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="cursor-pointer text-xs font-medium text-ubl-blue-text hover:underline"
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
                  isSelected={currentLesson.id === lesson.id}
                  isCompleted={completedLessonIds.has(lesson.id)}
                  isToggleDisabled={isLoading}
                  onSelect={handleSelectLesson}
                  onToggleUserLessonProgress={onToggleLessonProgress}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  },
);

export default LessonPlaylistPanel;
