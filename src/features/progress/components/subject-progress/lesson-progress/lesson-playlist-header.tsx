"use client";

import { Progress } from "@/shared/components/ui/progress";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { PanelRightClose, Search, X } from "lucide-react";
import { memo } from "react";

interface LessonPlaylistHeaderProps {
  completed: number;
  total: number;
  percentage: number;
  isLoading: boolean;
  searchQuery: string;
  onlyPending: boolean;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  onToggleOnlyPending: () => void;
  onCollapseDesktop?: () => void;
}

export const LessonPlaylistHeader = memo(
  ({
    completed,
    total,
    percentage,
    isLoading,
    searchQuery,
    onlyPending,
    onSearchChange,
    onClearSearch,
    onToggleOnlyPending,
    onCollapseDesktop,
  }: LessonPlaylistHeaderProps) => {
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
                {`${completed} / ${total}`}
              </span>
            )}
            {onCollapseDesktop ? (
              <button
                type="button"
                onClick={onCollapseDesktop}
                aria-label="Ocultar aulas"
                title="Ocultar aulas"
                className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:inline-flex"
              >
                <PanelRightClose className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <Progress value={percentage} className="h-1.5 bg-secondary" />

        <div className="flex items-center gap-2 pt-0.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar aula..."
              aria-label="Buscar aula na playlist"
              className="h-8 w-full rounded-lg border border-border-subtle bg-card pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground focus:border-ubl-blue-text/60 focus:outline-none focus:ring-1 focus:ring-ubl-blue-text/40"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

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
  },
);
