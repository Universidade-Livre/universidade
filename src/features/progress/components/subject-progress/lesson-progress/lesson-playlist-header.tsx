"use client";

import { Progress } from "@/shared/components/ui/progress";
import { SearchInput } from "@/shared/components/ui/search-input";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { PanelRightClose } from "lucide-react";
import { memo } from "react";

interface LessonPlaylistHeaderProps {
  progress: {
    completed: number;
    total: number;
    percentage: number;
  };
  isLoading: boolean;
  searchQuery: string;
  onlyPending: boolean;
  onSearchChange: (value: string) => void;
  onToggleOnlyPending: () => void;
  onCollapseDesktop?: () => void;
}

export const LessonPlaylistHeader = memo(function LessonPlaylistHeader({
  progress,
  isLoading,
  searchQuery,
  onlyPending,
  onSearchChange,
  onToggleOnlyPending,
  onCollapseDesktop,
}: LessonPlaylistHeaderProps) {
  return (
    <div className="shrink-0 space-y-3 border-b border-sidebar-border px-4 py-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold tracking-tight text-foreground">
          Aulas da disciplina
        </h3>
        <div className="flex items-center gap-2">
          {isLoading ? (
            <Skeleton className="h-4 w-16 rounded-sm bg-secondary" />
          ) : (
            <span className="text-xs font-semibold tabular-nums text-foreground/90">
              {`${progress.completed} / ${progress.total}`}
            </span>
          )}
          {Boolean(onCollapseDesktop) && (
            <button
              type="button"
              onClick={onCollapseDesktop}
              aria-label="Ocultar aulas"
              title="Ocultar aulas"
              className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:inline-flex"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <Progress value={progress.percentage} className="h-1.5 bg-secondary" />

      <div className="flex items-center gap-2 pt-0.5">
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Buscar aula..."
          aria-label="Buscar aula na playlist"
          className="flex-1"
        />

        <button
          type="button"
          aria-pressed={onlyPending}
          onClick={onToggleOnlyPending}
          className={cn(
            "h-8 shrink-0 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors",
            onlyPending
              ? "border-ubl-blue/50 bg-ubl-blue/15 text-ubl-blue-text"
              : "border-transparent bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          Pendentes
        </button>
      </div>
    </div>
  );
});
