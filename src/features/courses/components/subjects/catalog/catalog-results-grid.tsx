"use client";

import { SubjectCatalogCard } from "@/features/courses/components/subjects/subject-catalog-card";
import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { cn } from "@/shared/lib/utils";
import type { Subject } from "@/shared/types/course/subject.interface";
import { RotateCcw, Search } from "lucide-react";
import { memo } from "react";

export interface CatalogResultItem {
  subject: Subject;
  total: number;
  percentage: number;
  status: Exclude<ProgressStatusFilter, "all">;
  resumeLessonId: string | null;
}

interface CatalogResultsGridProps {
  items: readonly CatalogResultItem[];
  remainingCount: number;
  pageSize: number;
  isStale: boolean;
  onLoadMore: () => void;
  onResetFilters: () => void;
}

export const CatalogResultsGrid = memo(
  ({
    items,
    remainingCount,
    pageSize,
    isStale,
    onLoadMore,
    onResetFilters,
  }: CatalogResultsGridProps) => {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={<Search />}
          title="Nenhum curso encontrado com esses filtros"
          description="Tente ajustar o termo de busca, mudar o status ou limpar os filtros ativos."
          action={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onResetFilters}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Limpar filtros</span>
            </Button>
          }
        />
      );
    }

    return (
      <>
        <div
          className={cn(
            "grid grid-cols-1 gap-4 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
            isStale && "opacity-75",
          )}
        >
          {items.map((item) => (
            <SubjectCatalogCard
              key={item.subject.id}
              subject={item.subject}
              total={item.total}
              percentage={item.percentage}
              status={item.status}
              resumeLessonId={item.resumeLessonId}
            />
          ))}
        </div>

        {remainingCount > 0 && (
          <div className="flex justify-center pt-3">
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={onLoadMore}
            >
              {`Carregar mais cursos (${Math.min(pageSize, remainingCount)} de ${remainingCount} restantes)`}
            </Button>
          </div>
        )}
      </>
    );
  },
);
