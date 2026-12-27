"use client";

import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { SearchInput } from "@/shared/components/ui/search-input";
import { cn } from "@/shared/lib/utils";
import { memo, type ReactNode } from "react";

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

function FilterPillButton({
  isSelected,
  activeClass,
  onClick,
  tabularNums = false,
  children,
}: {
  isSelected: boolean;
  activeClass: string;
  onClick: () => void;
  tabularNums?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
        tabularNums && "tabular-nums",
        isSelected ? activeClass : INACTIVE_TAB_CLASS,
      )}
    >
      {children}
    </button>
  );
}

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
  }: CourseCurriculumFiltersProps) => (
    <div className="flex flex-col gap-3 border-b border-border-subtle py-4 xl:flex-row xl:items-center xl:justify-between">
      {semesterTabs.length > 1 ? (
        <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
          <legend className="sr-only">Filtrar por etapa</legend>
          <FilterPillButton
            isSelected={selectedSemester === null}
            activeClass={activeTabClass}
            onClick={() => onSelectSemester(null)}
          >
            Todas as etapas
          </FilterPillButton>
          {semesterTabs.map((sem) => {
            const isSelected = selectedSemester === sem.number;
            return (
              <FilterPillButton
                key={sem.id}
                isSelected={isSelected}
                activeClass={activeTabClass}
                tabularNums
                onClick={() => onSelectSemester(isSelected ? null : sem.number)}
              >
                {sem.percentage > 0
                  ? `Etapa ${sem.number} (${sem.percentage}%)`
                  : `Etapa ${sem.number}`}
              </FilterPillButton>
            );
          })}
        </fieldset>
      ) : (
        <div />
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
          <legend className="sr-only">Filtrar por status</legend>
          {STATUS_TABS.map((tab) => (
            <FilterPillButton
              key={tab.value}
              isSelected={statusFilter === tab.value}
              activeClass={activeTabClass}
              tabularNums
              onClick={() => onSelectStatus(tab.value)}
            >
              {tab.label}
            </FilterPillButton>
          ))}
        </fieldset>

        <SearchInput
          value={query}
          onChange={onQueryChange}
          placeholder="Buscar disciplina..."
          aria-label="Buscar disciplina no curso"
          className="w-full sm:w-56"
        />
      </div>
    </div>
  ),
);
