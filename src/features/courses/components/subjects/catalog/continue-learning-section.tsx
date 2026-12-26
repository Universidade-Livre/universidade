"use client";

import { ContinueLearningCard } from "@/features/courses/components/subjects/continue-learning-card";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import type { Subject } from "@/shared/types/course/subject.interface";
import { memo } from "react";

export interface ContinueLearningItem {
  subject: Subject;
  completed: number;
  total: number;
  percentage: number;
  resumeLessonId: string | null;
}

interface ContinueLearningSectionProps {
  items: readonly ContinueLearningItem[];
  onViewAllInProgress: () => void;
}

export const ContinueLearningSection = memo(
  ({ items, onViewAllInProgress }: ContinueLearningSectionProps) => {
    if (items.length === 0) {
      return null;
    }

    return (
      <section aria-labelledby="continue-estudando" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="continue-estudando"
            className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
          >
            Continue estudando
          </h2>

          {items.length > 2 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onViewAllInProgress}
            >
              {`Ver todos (${items.length})`}
            </Button>
          )}
        </div>

        <div
          className={cn(
            "grid grid-cols-1 gap-4",
            items.length >= 2 && "lg:grid-cols-2",
          )}
        >
          {items.slice(0, 2).map((item) => (
            <ContinueLearningCard
              key={item.subject.id}
              subject={item.subject}
              completed={item.completed}
              total={item.total}
              percentage={item.percentage}
              resumeLessonId={item.resumeLessonId}
            />
          ))}
        </div>
      </section>
    );
  },
);
