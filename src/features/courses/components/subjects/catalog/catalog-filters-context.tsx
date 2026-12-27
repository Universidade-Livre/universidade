"use client";

import type { SubjectCatalogActions } from "@/features/courses/hooks/use-subject-catalog";
import type {
  SubjectCatalogFacets,
  SubjectCatalogFilters,
} from "@/features/courses/lib/subject-catalog";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useMemo,
  useState,
} from "react";

interface CatalogFiltersStateValue {
  filters: SubjectCatalogFilters;
  facets: SubjectCatalogFacets;
  filteredCount: number;
  filtersPanelOpen: boolean;
  extraFilterCount: number;
  hasActiveFilters: boolean;
}

interface CatalogFiltersActionsValue {
  setFilter: SubjectCatalogActions["setFilter"];
  resetFilters: SubjectCatalogActions["resetFilters"];
  toggleFiltersPanel: () => void;
}

const CatalogFiltersStateContext =
  createContext<CatalogFiltersStateValue | null>(null);
const CatalogFiltersActionsContext =
  createContext<CatalogFiltersActionsValue | null>(null);

interface CatalogFiltersProviderProps {
  filters: SubjectCatalogFilters;
  facets: SubjectCatalogFacets;
  filteredCount: number;
  setFilter: SubjectCatalogActions["setFilter"];
  resetFilters: SubjectCatalogActions["resetFilters"];
  children: ReactNode;
}

export function CatalogFiltersProvider({
  filters,
  facets,
  filteredCount,
  setFilter,
  resetFilters,
  children,
}: CatalogFiltersProviderProps) {
  const [filtersPanelOpen, setFiltersPanelOpen] = useState(false);

  const toggleFiltersPanel = useCallback(() => {
    setFiltersPanelOpen((prev) => !prev);
  }, []);

  const stateValue = useMemo<CatalogFiltersStateValue>(() => {
    const extraFilterCount =
      (filters.status !== "all" ? 1 : 0) +
      (filters.category !== "all" ? 1 : 0) +
      (filters.duration !== "all" ? 1 : 0) +
      (filters.origin !== "all" ? 1 : 0);

    const hasActiveFilters =
      extraFilterCount > 0 ||
      filters.query.trim().length > 0 ||
      filters.sort !== "name-asc";

    return {
      filters,
      facets,
      filteredCount,
      filtersPanelOpen,
      extraFilterCount,
      hasActiveFilters,
    };
  }, [filters, facets, filteredCount, filtersPanelOpen]);

  const actionsValue = useMemo<CatalogFiltersActionsValue>(
    () => ({
      setFilter,
      resetFilters,
      toggleFiltersPanel,
    }),
    [setFilter, resetFilters, toggleFiltersPanel],
  );

  return (
    <CatalogFiltersStateContext value={stateValue}>
      <CatalogFiltersActionsContext value={actionsValue}>
        {children}
      </CatalogFiltersActionsContext>
    </CatalogFiltersStateContext>
  );
}

export function useCatalogFiltersState(): CatalogFiltersStateValue {
  const value = use(CatalogFiltersStateContext);
  if (!value) {
    throw new Error(
      "useCatalogFiltersState must be used within CatalogFiltersProvider",
    );
  }
  return value;
}

export function useCatalogFiltersActions(): CatalogFiltersActionsValue {
  const value = use(CatalogFiltersActionsContext);
  if (!value) {
    throw new Error(
      "useCatalogFiltersActions must be used within CatalogFiltersProvider",
    );
  }
  return value;
}
