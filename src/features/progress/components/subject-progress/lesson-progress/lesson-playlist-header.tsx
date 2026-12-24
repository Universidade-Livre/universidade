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
      <div className="shrink-0 space-y-3 border-b border-zinc-800 px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold tracking-tight text-zinc-100">
            Aulas da disciplina
          </h3>
          <div className="flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-4 w-16 rounded-sm bg-zinc-300/25" />
            ) : (
              <span className="text-xs font-semibold tabular-nums text-zinc-200">
                {`${completed} / ${total}`}
              </span>
            )}
            {onCollapseDesktop ? (
              <button
                type="button"
                onClick={onCollapseDesktop}
                aria-label="Ocultar aulas"
                title="Ocultar aulas"
                className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white lg:inline-flex"
              >
                <PanelRightClose className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <Progress value={percentage} className="h-1.5 bg-zinc-800" />

        <div className="flex items-center gap-2 pt-0.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar aula..."
              aria-label="Buscar aula na playlist"
              className="h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 pl-8 pr-7 text-xs text-zinc-100 placeholder:text-zinc-400 focus:border-blue-400/60 focus:outline-none focus:ring-1 focus:ring-blue-400/40"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-200"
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
                ? "border-blue-400/60 bg-blue-500/15 text-blue-200"
                : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white",
            )}
          >
            Pendentes
          </button>
        </div>
      </div>
    );
  },
);
