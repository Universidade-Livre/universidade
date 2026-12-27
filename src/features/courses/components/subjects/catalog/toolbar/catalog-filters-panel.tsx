"use client";

import {
  useCatalogFiltersActions,
  useCatalogFiltersState,
} from "@/features/courses/components/subjects/catalog/catalog-filters-context";
import {
  SUBJECT_DURATION_OPTIONS,
  SUBJECT_STATUS_OPTIONS,
} from "@/features/courses/lib/subject-catalog";
import { Button } from "@/shared/components/ui/button";
import { Surface } from "@/shared/components/ui/surface";
import { cn } from "@/shared/lib/utils";
import { memo, useCallback, useMemo } from "react";

interface FilterRowOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

function FilterButtonRow<T extends string>({
  label,
  options,
  selectedValue,
  bordered = false,
  onSelect,
}: {
  label: string;
  options: ReadonlyArray<FilterRowOption<T>>;
  selectedValue: T;
  bordered?: boolean;
  onSelect: (value: T) => void;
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

export const CatalogFiltersPanel = memo(function CatalogFiltersPanel() {
  const { filters, facets } = useCatalogFiltersState();
  const { setFilter } = useCatalogFiltersActions();

  const categoryOptions = useMemo<ReadonlyArray<FilterRowOption<string>>>(
    () => [
      { value: "all", label: "Todas" },
      ...facets.categories.map((category) => ({
        value: category.name,
        label: category.name,
        count: category.count,
      })),
    ],
    [facets.categories],
  );

  const handleStatusSelect = useCallback(
    (value: (typeof SUBJECT_STATUS_OPTIONS)[number]["value"]) =>
      setFilter("status", value),
    [setFilter],
  );

  const handleDurationSelect = useCallback(
    (value: (typeof SUBJECT_DURATION_OPTIONS)[number]["value"]) =>
      setFilter("duration", value),
    [setFilter],
  );

  const handleCategorySelect = useCallback(
    (value: string) =>
      setFilter(
        "category",
        value === "all" || value === filters.category ? "all" : value,
      ),
    [filters.category, setFilter],
  );

  return (
    <Surface
      elevation="card"
      border="subtle"
      radius="xl"
      padding="sm"
      className="space-y-3"
    >
      <FilterButtonRow
        label="Status:"
        options={SUBJECT_STATUS_OPTIONS}
        selectedValue={filters.status}
        onSelect={handleStatusSelect}
      />

      {facets.categories.length > 0 && (
        <FilterButtonRow
          label="Categoria:"
          bordered
          selectedValue={filters.category}
          options={categoryOptions}
          onSelect={handleCategorySelect}
        />
      )}

      <FilterButtonRow
        label="Duração:"
        bordered
        options={SUBJECT_DURATION_OPTIONS}
        selectedValue={filters.duration}
        onSelect={handleDurationSelect}
      />
    </Surface>
  );
});
