"use client";

import {
  useCatalogFiltersActions,
  useCatalogFiltersState,
} from "@/features/courses/components/subjects/catalog/catalog-filters-context";
import { SearchInput } from "@/shared/components/ui/search-input";
import { memo, useCallback } from "react";

export const CatalogSearchInput = memo(function CatalogSearchInput() {
  const { filters } = useCatalogFiltersState();
  const { setFilter } = useCatalogFiltersActions();

  const handleQueryChange = useCallback(
    (value: string) => setFilter("query", value),
    [setFilter],
  );

  return (
    <SearchInput
      value={filters.query}
      onChange={handleQueryChange}
      placeholder="Buscar curso..."
      aria-label="Buscar curso no catálogo"
      className="w-full sm:w-56"
    />
  );
});
