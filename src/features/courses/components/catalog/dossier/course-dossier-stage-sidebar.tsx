"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { SemesterSummary } from "@/features/courses/lib/catalog";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Layers } from "lucide-react";
import { memo } from "react";

interface CourseDossierStageSidebarProps {
  courseSlug: string;
  courseName: string;
  semesterSummaries: ReadonlyArray<SemesterSummary>;
  activeSemesterNumber: number | undefined;
  showAllStages: boolean;
  onSelectSemester: (semesterNumber: number) => void;
  onToggleShowAll: () => void;
}

export const CourseDossierStageSidebar = memo(
  ({
    courseSlug,
    courseName,
    semesterSummaries,
    activeSemesterNumber,
    showAllStages,
    onSelectSemester,
    onToggleShowAll,
  }: CourseDossierStageSidebarProps) => {
    const theme = getCourseVisualTheme(courseSlug);

    return (
      <aside className="border-b border-zinc-800/80 bg-zinc-900/35 p-4 sm:p-5 lg:border-b-0 lg:border-r">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Layers className="h-3.5 w-3.5" />
            <span>Etapas do curso</span>
          </span>
          {semesterSummaries.length > 1 ? (
            <button
              type="button"
              onClick={onToggleShowAll}
              className={cn(
                "cursor-pointer text-xs font-medium hover:underline",
                theme.accentText,
              )}
            >
              {showAllStages ? "Focar etapa" : "Ver todas"}
            </button>
          ) : null}
        </div>

        <div
          className="flex flex-row gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:pb-0"
          role="tablist"
          aria-label={`Etapas de ${courseName}`}
        >
          {semesterSummaries.map((semesterSummary) => {
            const { semester } = semesterSummary;
            const isSelected =
              !showAllStages && semester.number === activeSemesterNumber;

            return (
              <button
                key={semester.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectSemester(semester.number)}
                className={cn(
                  "min-w-44 shrink-0 cursor-pointer rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 lg:min-w-0",
                  isSelected
                    ? theme.activeTab
                    : "border-zinc-800/90 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900/80 hover:text-white",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">
                    {`Etapa ${semester.number}`}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    {`${semesterSummary.subjectsCount} ${
                      semesterSummary.subjectsCount === 1
                        ? "matéria"
                        : "matérias"
                    }`}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-400">
                  <span>{`${semesterSummary.lessonsCount} aulas`}</span>
                  {semesterSummary.totalDurationSeconds > 0 ? (
                    <span>
                      {formatDuration(semesterSummary.totalDurationSeconds)}
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    );
  },
);
