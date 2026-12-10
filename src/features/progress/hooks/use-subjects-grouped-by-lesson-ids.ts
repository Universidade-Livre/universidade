"use client";

import { useTRPC } from "@/shared/lib/trpc";
import { Subject } from "@/shared/types/course/subject.interface";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";

const MAX_LESSON_IDS: number = 50;

export const useSubjectsGroupedByLessonIds = (lessonIds: string[]) => {
  const trpc = useTRPC();
  const uniqueLessonIds = useMemo<string[]>(
    () => Array.from(new Set(lessonIds)),
    [lessonIds],
  );

  const uniqueLessonIdChunks = useMemo<string[][]>(() => {
    if (!uniqueLessonIds.length) {
      return [];
    }

    return Array.from(
      { length: Math.ceil(uniqueLessonIds.length / MAX_LESSON_IDS) },
      (_, index) =>
        uniqueLessonIds.slice(
          index * MAX_LESSON_IDS,
          index * MAX_LESSON_IDS + MAX_LESSON_IDS,
        ),
    );
  }, [uniqueLessonIds]);

  const subjectQueries = useQueries({
    queries: uniqueLessonIdChunks.map((uniqueLessonIdChunk) =>
      trpc.subject.getGroupedByLessonIds.queryOptions({
        lessonIds: uniqueLessonIdChunk,
      }),
    ),
  });

  const subjectsGroupedByLessonIds = useMemo<Array<[lessonIds: string[], subject: Subject]>>(() => {
    const result = new Map<string, { lessonIds: Set<string>; subject: Subject }>();
    for (const subjectQuery of subjectQueries) {
      for (const [ids, subject] of subjectQuery.data ?? []) {
        const subjectGroupedByLessonIds = result.get(subject.id);
        if (subjectGroupedByLessonIds) {
          ids.forEach((id) => subjectGroupedByLessonIds.lessonIds.add(id));
        } else {
          result.set(subject.id, { lessonIds: new Set(ids), subject });
        }
      }
    }

    return Array.from(result.values(), ({ lessonIds: ids, subject }) => [
      [...ids],
      subject,
    ]);
  }, [subjectQueries]);

  return {
    subjectsGroupedByLessonIds,
    isLoading: subjectQueries.some((query) => query.isLoading),
    isError: subjectQueries.some((query) => query.isError),
  };
};

export default useSubjectsGroupedByLessonIds;
