"use client";

import HomeProgressItem from "@/features/home/components/home-progress-item";
import HomeProgressSkeleton from "@/features/home/components/home-progress-skeleton";
import useUserSubjectLessonProgress, {
  UserSubjectLessonProgressOrder,
} from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { Button } from "@/shared/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { routes } from "@/shared/lib/routes";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";

const ORDER_OPTIONS = Object.values(UserSubjectLessonProgressOrder);
const MAX_VISIBLE_ITEMS = 4;

export const HomeProgress = () => {
  const {
    subjects,
    getSubjectLessonProgress,
    getSubjectResumeLessonId,
    orderBy,
    setOrderBy,
    isLoading,
  } = useUserSubjectLessonProgress();

  const handleOrderChange = useCallback(
    (value: string) => {
      setOrderBy(value as UserSubjectLessonProgressOrder);
    },
    [setOrderBy],
  );

  if (isLoading) {
    return <HomeProgressSkeleton />;
  }

  if (!subjects || subjects.length === 0) {
    return null;
  }

  const visibleSubjects = subjects.slice(0, MAX_VISIBLE_ITEMS);
  const hasMore = subjects.length > MAX_VISIBLE_ITEMS;

  return (
    <section
      aria-labelledby="home-progress-heading"
      className="border-t border-border-subtle bg-background px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2
              id="home-progress-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Continue onde parou
            </h2>
            <p className="text-sm text-muted-foreground">
              Retome rapidamente as disciplinas que você já iniciou.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Ordenar por</span>
              <Select value={orderBy} onValueChange={handleOrderChange}>
                <SelectTrigger
                  aria-label="Ordenar disciplinas em andamento"
                  className="h-9 w-36 cursor-pointer bg-card"
                >
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_OPTIONS.map((option) => (
                    <SelectItem
                      key={option}
                      value={option}
                      className="cursor-pointer"
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {hasMore ? (
              <Button asChild variant="ghost" size="sm">
                <Link href={routes.myCourse()}>
                  <span>Ver todas</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleSubjects.map((subject) => (
            <HomeProgressItem
              key={subject.id}
              subject={subject}
              resumeLessonId={getSubjectResumeLessonId(subject)}
              subjectProgress={getSubjectLessonProgress(
                subject.id,
                subject.lessons,
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeProgress;
