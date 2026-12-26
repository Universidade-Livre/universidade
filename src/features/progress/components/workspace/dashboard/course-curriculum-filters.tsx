"use client";

import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";
import { Search, X } from "lucide-react";
import { memo, useCallback } from "react";

const STATUS_TABS: ReadonlyArray<{
  value: ProgressStatusFilter;
  label: string;
}> = [
  { value: "all", label: "Todas" },
  { value: "in_progress", label: "Em andamento" },
  { value: "completed", label: "Concluídas" },
];

const INACTIVE_TAB_CLASS =
  "border-transparent bg-card text-muted-foreground hover:bg-muted hover:text-foreground";

interface SemesterTabOption {
  id: string;
  number: number;
  percentage: number;
}

interface CourseCurriculumFiltersProps {
  semesterTabs: readonly SemesterTabOption[];
  selectedSemester: number | null;
  statusFilter: ProgressStatusFilter;
  query: string;
  activeTabClass: string;
  onSelectSemester: (semesterNumber: number | null) => void;
  onSelectStatus: (status: ProgressStatusFilter) => void;
  onQueryChange: (query: string) => void;
}

export const CourseCurriculumFilters = memo(
  ({
    semesterTabs,
    selectedSemester,
    statusFilter,
    query,
    activeTabClass,
    onSelectSemester,
    onSelectStatus,
    onQueryChange,
  }: CourseCurriculumFiltersProps) => {
    const handleClearQuery = useCallback(() => {
      onQueryChange("");
    }, [onQueryChange]);

    return (
      <div className="flex flex-col gap-3 border-b border-border-subtle py-4 xl:flex-row xl:items-center xl:justify-between">
        {semesterTabs.length > 1 ? (
          <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
            <legend className="sr-only">Filtrar por etapa</legend>
            <button
              type="button"
              onClick={() => onSelectSemester(null)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                selectedSemester === null ? activeTabClass : INACTIVE_TAB_CLASS,
              )}
            >
              Todas as etapas
            </button>
            {semesterTabs.map((sem) => {
              const isSelected = selectedSemester === sem.number;
              return (
                <button
                  key={sem.id}
                  type="button"
                  onClick={() =>
                    onSelectSemester(isSelected ? null : sem.number)
                  }
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors",
                    isSelected ? activeTabClass : INACTIVE_TAB_CLASS,
                  )}
                >
                  {sem.percentage > 0
                    ? `Etapa ${sem.number} (${sem.percentage}%)`
                    : `Etapa ${sem.number}`}
                </button>
              );
            })}
          </fieldset>
        ) : (
          <div />
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
            <legend className="sr-only">Filtrar por status</legend>
            {STATUS_TABS.map((tab) => {
              const isSelected = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onSelectStatus(tab.value)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors",
                    isSelected ? activeTabClass : INACTIVE_TAB_CLASS,
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </fieldset>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Buscar disciplina no curso"
              placeholder="Buscar disciplina..."
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              className="h-8 border-border-subtle bg-card pr-8 pl-8 text-xs text-foreground placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={handleClearQuery}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    );
  },
);
