"use client";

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
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Surface } from "@/shared/components/ui/surface";
import {
  ArrowUpDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { memo, useMemo } from "react";

const STATUS_OPTIONS: ReadonlyArray<{
  value: ProgressStatusFilter;
  label: string;
}> = [
  { value: "all", label: "Todos" },
  { value: "not_started", label: "Não iniciados" },
  { value: "in_progress", label: "Em andamento" },
  { value: "completed", label: "Concluídos" },
];

const STATUS_LABELS: Record<Exclude<ProgressStatusFilter, "all">, string> = {
  not_started: "Não iniciados",
  in_progress: "Em andamento",
  completed: "Concluídos",
};

const DURATION_OPTIONS: ReadonlyArray<{
  value: SubjectDurationFilter;
  label: string;
}> = [
  { value: "all", label: "Qualquer duração" },
  { value: "short", label: "Até 5h" },
  { value: "medium", label: "5h a 15h" },
  { value: "long", label: "15h+" },
];

const DURATION_LABELS: Record<Exclude<SubjectDurationFilter, "all">, string> = {
  short: "Até 5h",
  medium: "5h a 15h",
  long: "15h+",
};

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
    const trackNameBySlug = useMemo(
      () => new Map(tracks.map((track) => [track.slug, track.name])),
      [tracks],
    );

    const extraFilterCount =
      (filters.status !== "all" ? 1 : 0) +
      (filters.category !== "all" ? 1 : 0) +
      (filters.duration !== "all" ? 1 : 0) +
      (filters.origin !== "all" ? 1 : 0);

    const hasActiveFilters =
      extraFilterCount > 0 ||
      filters.query.trim().length > 0 ||
      filters.sort !== "name-asc";

    const activeExtraPills = useMemo(() => {
      const pills: Array<{ key: string; label: string; onRemove: () => void }> =
        [];

      if (filters.status !== "all") {
        pills.push({
          key: "status",
          label: STATUS_LABELS[filters.status],
          onRemove: () => onStatusChange("all"),
        });
      }
      if (filters.origin !== "all") {
        pills.push({
          key: "origin",
          label:
            filters.origin === "standalone"
              ? "Cursos livres e Especializações"
              : (trackNameBySlug.get(filters.origin) ?? filters.origin),
          onRemove: () => onOriginChange("all"),
        });
      }
      if (filters.category !== "all") {
        pills.push({
          key: "category",
          label: filters.category,
          onRemove: () => onCategoryChange("all"),
        });
      }
      if (filters.duration !== "all") {
        pills.push({
          key: "duration",
          label: DURATION_LABELS[filters.duration],
          onRemove: () => onDurationChange("all"),
        });
      }

      return pills;
    }, [
      filters.status,
      filters.origin,
      filters.category,
      filters.duration,
      trackNameBySlug,
      onStatusChange,
      onOriginChange,
      onCategoryChange,
      onDurationChange,
    ]);

    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="todos-os-cursos-heading"
              className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              Todos os cursos
            </h2>
            <Badge variant="secondary" className="tabular-nums">
              {filteredCount}
            </Badge>

            <Select value={filters.origin} onValueChange={onOriginChange}>
              <SelectTrigger
                aria-label="Selecionar origem dos cursos"
                size="sm"
                className="h-7 border-transparent bg-transparent px-2 text-xs text-muted-foreground shadow-none hover:bg-muted hover:text-foreground"
              >
                <SelectValue placeholder="Todas as origens" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as origens</SelectItem>
                {standaloneCount > 0 && (
                  <SelectItem value="standalone">
                    {`Cursos livres e Especializações (${standaloneCount})`}
                  </SelectItem>
                )}
                {tracks.map((track) => (
                  <SelectItem key={track.slug} value={track.slug}>
                    {`${track.name} (${track.count})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={filters.query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Buscar..."
                aria-label="Buscar cursos"
                className="h-8 bg-card pl-8 pr-7 text-xs"
              />
              {filters.query.length > 0 && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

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
          <Surface
            elevation="card"
            border="subtle"
            radius="xl"
            padding="sm"
            className="space-y-3"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Status:
              </span>
              {STATUS_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="xs"
                  variant={
                    filters.status === option.value ? "brand-blue" : "secondary"
                  }
                  onClick={() => onStatusChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-border-subtle pt-3">
                <span className="mr-1 text-xs font-medium text-muted-foreground">
                  Categoria:
                </span>
                <Button
                  type="button"
                  size="xs"
                  variant={
                    filters.category === "all" ? "brand-blue" : "secondary"
                  }
                  onClick={() => onCategoryChange("all")}
                >
                  Todas
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category.name}
                    type="button"
                    size="xs"
                    variant={
                      filters.category === category.name
                        ? "brand-blue"
                        : "secondary"
                    }
                    onClick={() =>
                      onCategoryChange(
                        filters.category === category.name
                          ? "all"
                          : category.name,
                      )
                    }
                  >
                    <span>{category.name}</span>
                    <span className="tabular-nums opacity-75">
                      {category.count}
                    </span>
                  </Button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 border-t border-border-subtle pt-3">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Duração:
              </span>
              {DURATION_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="xs"
                  variant={
                    filters.duration === option.value
                      ? "brand-blue"
                      : "secondary"
                  }
                  onClick={() => onDurationChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </Surface>
        )}

        {activeExtraPills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeExtraPills.map((pill) => (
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
        )}
      </div>
    );
  },
);
