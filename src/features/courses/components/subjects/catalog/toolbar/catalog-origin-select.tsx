"use client";

import type { SubjectOriginFilter } from "@/features/courses/lib/subject-catalog";
import { Badge } from "@/shared/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { memo } from "react";

interface CatalogOriginSelectProps {
  filteredCount: number;
  origin: SubjectOriginFilter;
  standaloneCount: number;
  tracks: ReadonlyArray<{ slug: string; name: string; count: number }>;
  onOriginChange: (origin: SubjectOriginFilter) => void;
}

export const CatalogOriginSelect = memo(
  ({
    filteredCount,
    origin,
    standaloneCount,
    tracks,
    onOriginChange,
  }: CatalogOriginSelectProps) => (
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

      <Select value={origin} onValueChange={onOriginChange}>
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
  ),
);
