"use client";

import {
  useCatalogFiltersActions,
  useCatalogFiltersState,
} from "@/features/courses/components/subjects/catalog/catalog-filters-context";
import {
  SUBJECT_DURATION_LABELS,
  SUBJECT_STATUS_LABELS,
} from "@/features/courses/lib/subject-catalog";
import { Button } from "@/shared/components/ui/button";
import { RotateCcw, X } from "lucide-react";
import { memo, useMemo } from "react";

export const CatalogActiveFilters = memo(function CatalogActiveFilters() {
  const { filters, facets, hasActiveFilters } = useCatalogFiltersState();
  const { setFilter, resetFilters } = useCatalogFiltersActions();

  const trackNameBySlug = useMemo(
    () => new Map(facets.tracks.map((track) => [track.slug, track.name])),
    [facets.tracks],
  );

  const pills = useMemo(() => {
    const list: Array<{ key: string; label: string; onRemove: () => void }> =
      [];

    if (filters.status !== "all") {
      list.push({
        key: "status",
        label: SUBJECT_STATUS_LABELS[filters.status],
        onRemove: () => setFilter("status", "all"),
      });
    }
    if (filters.origin !== "all") {
      list.push({
        key: "origin",
        label:
          filters.origin === "standalone"
            ? "Cursos livres e Especializações"
            : (trackNameBySlug.get(filters.origin) ?? filters.origin),
        onRemove: () => setFilter("origin", "all"),
      });
    }
    if (filters.category !== "all") {
      list.push({
        key: "category",
        label: filters.category,
        onRemove: () => setFilter("category", "all"),
      });
    }
    if (filters.duration !== "all") {
      list.push({
        key: "duration",
        label: SUBJECT_DURATION_LABELS[filters.duration],
        onRemove: () => setFilter("duration", "all"),
      });
    }

    return list;
  }, [
    filters.status,
    filters.origin,
    filters.category,
    filters.duration,
    trackNameBySlug,
    setFilter,
  ]);

  if (pills.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {pills.map((pill) => (
        <Button
          key={pill.key}
          type="button"
          variant="secondary"
          size="xs"
          onClick={pill.onRemove}
        >
          <span>{pill.label}</span>
          <X className="h-3 w-3" />
        </Button>
      ))}

      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={resetFilters}
        >
          <RotateCcw className="h-3 w-3" />
          <span>Limpar filtros</span>
        </Button>
      )}
    </div>
  );
});
