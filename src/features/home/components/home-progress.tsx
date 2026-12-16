"use client";

import HomeProgressItem from "@/features/home/components/home-progress-item";
import HomeProgressSkeleton from "@/features/home/components/home-progress-skeleton";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import useUserSubjectLessonProgress, {
  UserSubjectLessonProgressOrder,
} from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { useCallback } from "react";

const ORDER_OPTIONS = Object.values(UserSubjectLessonProgressOrder);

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

  return (
    <div className="mx-auto mb-8 max-w-7xl px-6 sm:mb-10 sm:px-10 md:mb-16 lg:mb-20 lg:px-14">
      <Card className="w-full border-0 bg-card p-10 sm:p-14">
        <CardHeader className="p-0 pb-2">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <CardTitle className="text-4xl sm:text-5xl md:text-[3.5rem] font-semibold leading-[1.05] tracking-[-0.03em] bg-clip-text text-transparent bg-linear-to-br from-zinc-100 via-zinc-300 to-zinc-400">
              Continue onde parou
            </CardTitle>
            <div className="flex items-center gap-3">
              <span className="uppercase text-xs text-zinc-400">
                Ordenar por
              </span>
              <Select
                value={orderBy}
                onValueChange={handleOrderChange}
              >
                <SelectTrigger className="w-32 cursor-pointer">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_OPTIONS.map(
                    (option) => (
                      <SelectItem
                        key={option}
                        value={option}
                        className="cursor-pointer"
                      >
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <CardDescription className="mt-3 text-base sm:text-lg text-zinc-200/90 font-light leading-relaxed">
            Retome rapidamente os cursos em andamento.
          </CardDescription>
        </CardHeader>

        <ScrollArea className="h-60" viewportClassName="overscroll-y-contain">
          <div className="pt-0 pr-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
            {subjects.map((subject) => (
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
        </ScrollArea>
      </Card>
    </div>
  );
};

export default HomeProgress;
