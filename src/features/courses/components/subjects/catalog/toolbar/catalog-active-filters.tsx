"use client";

import type {
  SubjectCatalogFilters,
  SubjectDurationFilter,
  SubjectOriginFilter,
} from "@/features/courses/lib/subject-catalog";
import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { RotateCcw, X } from "lucide-react";
import { memo, useMemo } from "react";

const STATUS_LABELS: Record<Exclude<ProgressStatusFilter, "all">, string> = {
  not_started: "Não iniciados",
  in_progress: "Em andamento",
  completed: "Concluídos",
};

const DURATION_LABELS: Record<Exclude<SubjectDurationFilter, "all">, string> = {
  short: "Até 5h",
  medium: "5h a 15h",
  long: "15h+",
};

interface CatalogActiveFiltersProps {
  filters: SubjectCatalogFilters;
  tracks: ReadonlyArray<{ slug: string; name: string }>;
  hasActiveFilters: boolean;
  onStatusChange: (status: ProgressStatusFilter) => void;
  onOriginChange: (origin: SubjectOriginFilter) => void;
  onCategoryChange: (category: string) => void;
  onDurationChange: (duration: SubjectDurationFilter) => void;
  onResetFilters: () => void;
}

export const CatalogActiveFilters = memo(
  ({
    filters,
    tracks,
    hasActiveFilters,
    onStatusChange,
    onOriginChange,
    onCategoryChange,
    onDurationChange,
    onResetFilters,
  }: CatalogActiveFiltersProps) => {
    const pills = useMemo(() => {
      const trackNameBySlug = new Map(
        tracks.map((track) => [track.slug, track.name]),
      );
      const list: Array<{ key: string; label: string; onRemove: () => void }> =
        [];

      if (filters.status !== "all") {
        list.push({
          key: "status",
          label: STATUS_LABELS[filters.status],
          onRemove: () => onStatusChange("all"),
        });
      }
      if (filters.origin !== "all") {
        list.push({
          key: "origin",
          label:
            filters.origin === "standalone"
              ? "Cursos livres e Especializações"
              : (trackNameBySlug.get(filters.origin) ?? filters.origin),
          onRemove: () => onOriginChange("all"),
        });
      }
      if (filters.category !== "all") {
        list.push({
          key: "category",
          label: filters.category,
          onRemove: () => onCategoryChange("all"),
        });
      }
      if (filters.duration !== "all") {
        list.push({
          key: "duration",
          label: DURATION_LABELS[filters.duration],
          onRemove: () => onDurationChange("all"),
        });
      }

      return list;
    }, [
      filters.status,
      filters.origin,
      filters.category,
      filters.duration,
      tracks,
      onStatusChange,
      onOriginChange,
      onCategoryChange,
      onDurationChange,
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
            onClick={onResetFilters}
          >
            <RotateCcw className="h-3 w-3" />
            <span>Limpar filtros</span>
          </Button>
        )}
      </div>
    );
  },
);
