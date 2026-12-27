"use client";

import {
  useCatalogFiltersActions,
  useCatalogFiltersState,
} from "@/features/courses/components/subjects/catalog/catalog-filters-context";
import { Badge } from "@/shared/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { memo, useCallback } from "react";

export const CatalogOriginSelect = memo(function CatalogOriginSelect() {
  const { filters, facets, filteredCount } = useCatalogFiltersState();
  const { setFilter } = useCatalogFiltersActions();

  const handleOriginChange = useCallback(
    (value: string) => setFilter("origin", value),
    [setFilter],
  );

  return (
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

      <Select value={filters.origin} onValueChange={handleOriginChange}>
        <SelectTrigger
          aria-label="Selecionar origem dos cursos"
          size="sm"
          className="h-7 border-transparent bg-transparent px-2 text-xs text-muted-foreground shadow-none hover:bg-muted hover:text-foreground"
        >
          <SelectValue placeholder="Todas as origens" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as origens</SelectItem>
          {facets.standaloneCount > 0 && (
            <SelectItem value="standalone">
              {`Cursos livres e Especializações (${facets.standaloneCount})`}
            </SelectItem>
          )}
          {facets.tracks.map((track) => (
            <SelectItem key={track.slug} value={track.slug}>
              {`${track.name} (${track.count})`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
});
