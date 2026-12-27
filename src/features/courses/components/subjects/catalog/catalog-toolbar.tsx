"use client";

import {
  useCatalogFiltersActions,
  useCatalogFiltersState,
} from "@/features/courses/components/subjects/catalog/catalog-filters-context";
import { CatalogActiveFilters } from "@/features/courses/components/subjects/catalog/toolbar/catalog-active-filters";
import { CatalogFiltersPanel } from "@/features/courses/components/subjects/catalog/toolbar/catalog-filters-panel";
import { CatalogOriginSelect } from "@/features/courses/components/subjects/catalog/toolbar/catalog-origin-select";
import { CatalogSearchInput } from "@/features/courses/components/subjects/catalog/toolbar/catalog-search-input";
import { isValidSubjectSort } from "@/features/courses/lib/subject-catalog";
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
import { memo, useCallback } from "react";

export const CatalogToolbar = memo(function CatalogToolbar() {
  const { filters, filtersPanelOpen, extraFilterCount } =
    useCatalogFiltersState();
  const { setFilter, toggleFiltersPanel } = useCatalogFiltersActions();

  const handleSortChange = useCallback(
    (value: string) => {
      if (isValidSubjectSort(value)) {
        setFilter("sort", value);
      }
    },
    [setFilter],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <CatalogOriginSelect />

        <div className="flex flex-wrap items-center gap-2">
          <CatalogSearchInput />

          <Button
            type="button"
            variant={
              filtersPanelOpen || extraFilterCount > 0 ? "secondary" : "ghost"
            }
            size="sm"
            onClick={toggleFiltersPanel}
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

          <Select value={filters.sort} onValueChange={handleSortChange}>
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

      {filtersPanelOpen && <CatalogFiltersPanel />}

      <CatalogActiveFilters />
    </div>
  );
});
