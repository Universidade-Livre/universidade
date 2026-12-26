"use client";

import type {
  SubjectCatalogFilters,
  SubjectDurationFilter,
} from "@/features/courses/lib/subject-catalog";
import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { Surface } from "@/shared/components/ui/surface";
import { cn } from "@/shared/lib/utils";
import { memo } from "react";

const STATUS_OPTIONS: ReadonlyArray<{
  value: ProgressStatusFilter;
  label: string;
}> = [
  { value: "all", label: "Todos" },
  { value: "not_started", label: "Não iniciados" },
  { value: "in_progress", label: "Em andamento" },
  { value: "completed", label: "Concluídos" },
];

const DURATION_OPTIONS: ReadonlyArray<{
  value: SubjectDurationFilter;
  label: string;
}> = [
  { value: "all", label: "Qualquer duração" },
  { value: "short", label: "Até 5h" },
  { value: "medium", label: "5h a 15h" },
  { value: "long", label: "15h+" },
];

interface FilterRowOption {
  value: string;
  label: string;
  count?: number;
}

function FilterButtonRow({
  label,
  options,
  selectedValue,
  bordered = false,
  onSelect,
}: {
  label: string;
  options: readonly FilterRowOption[];
  selectedValue: string;
  bordered?: boolean;
  onSelect: (value: string) => void;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5",
        bordered && "border-t border-border-subtle pt-3",
      )}
    >
      <span className="mr-1 text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          size="xs"
          variant={selectedValue === option.value ? "brand-blue" : "secondary"}
          onClick={() => onSelect(option.value)}
        >
          <span>{option.label}</span>
          {option.count !== undefined && (
            <span className="tabular-nums opacity-75">{option.count}</span>
          )}
        </Button>
      ))}
    </div>
  );
}

interface CatalogFiltersPanelProps {
  filters: SubjectCatalogFilters;
  categories: ReadonlyArray<{ name: string; count: number }>;
  onStatusChange: (status: ProgressStatusFilter) => void;
  onCategoryChange: (category: string) => void;
  onDurationChange: (duration: SubjectDurationFilter) => void;
}

export const CatalogFiltersPanel = memo(
  ({
    filters,
    categories,
    onStatusChange,
    onCategoryChange,
    onDurationChange,
  }: CatalogFiltersPanelProps) => (
    <Surface
      elevation="card"
      border="subtle"
      radius="xl"
      padding="sm"
      className="space-y-3"
    >
      <FilterButtonRow
        label="Status:"
        options={STATUS_OPTIONS}
        selectedValue={filters.status}
        onSelect={(value) => onStatusChange(value as ProgressStatusFilter)}
      />

      {categories.length > 0 && (
        <FilterButtonRow
          label="Categoria:"
          bordered
          selectedValue={filters.category}
          options={[
            { value: "all", label: "Todas" },
            ...categories.map((category) => ({
              value: category.name,
              label: category.name,
              count: category.count,
            })),
          ]}
          onSelect={(value) =>
            onCategoryChange(
              value === "all" || value === filters.category ? "all" : value,
            )
          }
        />
      )}

      <FilterButtonRow
        label="Duração:"
        bordered
        options={DURATION_OPTIONS}
        selectedValue={filters.duration}
        onSelect={(value) => onDurationChange(value as SubjectDurationFilter)}
      />
    </Surface>
  ),
);
