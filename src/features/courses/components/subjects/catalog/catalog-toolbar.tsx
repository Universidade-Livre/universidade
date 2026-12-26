"use client";

import { CatalogActiveFilters } from "@/features/courses/components/subjects/catalog/toolbar/catalog-active-filters";
import { CatalogFiltersPanel } from "@/features/courses/components/subjects/catalog/toolbar/catalog-filters-panel";
import { CatalogOriginSelect } from "@/features/courses/components/subjects/catalog/toolbar/catalog-origin-select";
import { CatalogSearchInput } from "@/features/courses/components/subjects/catalog/toolbar/catalog-search-input";
import {
  isValidSubjectSort,
  type SubjectCatalogFilters,
  type SubjectDurationFilter,
  type SubjectOriginFilter,
  type SubjectSortOption,
} from "@/features/courses/lib/subject-catalog";
import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { ArrowUpDown, SlidersHorizontal } from "lucide-react";
import { memo } from "react";

interface CatalogToolbarProps {
  filteredCount: number;
  filters: SubjectCatalogFilters;
  standaloneCount: number;
  tracks: ReadonlyArray<{ slug: string; name: string; count: number }>;
  categories: ReadonlyArray<{ name: string; count: number }>;
  filtersPanelOpen: boolean;
  onToggleFiltersPanel: () => void;
  onQueryChange: (query: string) => void;
  onOriginChange: (origin: SubjectOriginFilter) => void;
  onCategoryChange: (category: string) => void;
  onDurationChange: (duration: SubjectDurationFilter) => void;
  onStatusChange: (status: ProgressStatusFilter) => void;
  onSortChange: (sort: SubjectSortOption) => void;
  onResetFilters: () => void;
}

export const CatalogToolbar = memo(
  ({
    filteredCount,
    filters,
    standaloneCount,
    tracks,
    categories,
    filtersPanelOpen,
    onToggleFiltersPanel,
    onQueryChange,
    onOriginChange,
    onCategoryChange,
    onDurationChange,
    onStatusChange,
    onSortChange,
    onResetFilters,
  }: CatalogToolbarProps) => {
    const extraFilterCount =
      (filters.status !== "all" ? 1 : 0) +
      (filters.category !== "all" ? 1 : 0) +
      (filters.duration !== "all" ? 1 : 0) +
      (filters.origin !== "all" ? 1 : 0);

    const hasActiveFilters =
      extraFilterCount > 0 ||
      filters.query.trim().length > 0 ||
      filters.sort !== "name-asc";

    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CatalogOriginSelect
            filteredCount={filteredCount}
            origin={filters.origin}
            standaloneCount={standaloneCount}
            tracks={tracks}
            onOriginChange={onOriginChange}
          />

          <div className="flex flex-wrap items-center gap-2">
            <CatalogSearchInput value={filters.query} onChange={onQueryChange} />

            <Button
              type="button"
              variant={
                filtersPanelOpen || extraFilterCount > 0 ? "secondary" : "ghost"
              }
              size="sm"
              onClick={onToggleFiltersPanel}
              aria-expanded={filtersPanelOpen}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filtros</span>
              {extraFilterCount > 0 && (
                <Badge
                  variant="info"
                  className="px-1.5 py-0 text-[10px] tabular-nums"
                >
                  {extraFilterCount}
                </Badge>
              )}
            </Button>

            <Select
              value={filters.sort}
              onValueChange={(value) => {
                if (isValidSubjectSort(value)) {
                  onSortChange(value);
                }
              }}
            >
              <SelectTrigger
                aria-label="Ordenar cursos"
                size="sm"
                className="h-8 w-auto gap-1.5 border-transparent bg-transparent px-2.5 text-xs text-foreground shadow-none hover:bg-muted"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                <SelectValue placeholder="Ordenar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Nome (A–Z)</SelectItem>
                <SelectItem value="lessons-desc">Mais aulas</SelectItem>
                <SelectItem value="duration-asc">Menor duração</SelectItem>
                <SelectItem value="duration-desc">Maior duração</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filtersPanelOpen && (
          <CatalogFiltersPanel
            filters={filters}
            categories={categories}
            onStatusChange={onStatusChange}
            onCategoryChange={onCategoryChange}
            onDurationChange={onDurationChange}
          />
        )}

        <CatalogActiveFilters
          filters={filters}
          tracks={tracks}
          hasActiveFilters={hasActiveFilters}
          onStatusChange={onStatusChange}
          onOriginChange={onOriginChange}
          onCategoryChange={onCategoryChange}
          onDurationChange={onDurationChange}
          onResetFilters={onResetFilters}
        />
      </div>
    );
  },
);
