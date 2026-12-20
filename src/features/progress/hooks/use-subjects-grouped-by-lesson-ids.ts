"use client";

import { useTRPC } from "@/shared/lib/trpc";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";

const MAX_LESSON_IDS: number = 50;

export const useSubjectsGroupedByLessonIds = (lessonIds: string[]) => {
  const trpc = useTRPC();
  const uniqueLessonIds = useMemo<string[]>(
    () => Array.from(new Set(lessonIds)).sort(),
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

  return useQueries({
    queries: uniqueLessonIdChunks.map((uniqueLessonIdChunk) =>
      trpc.subject.getGroupedByLessonIds.queryOptions(
        { lessonIds: uniqueLessonIdChunk },
        {
          staleTime: Infinity,
          gcTime: 60 * 60 * 1000,
        },
      ),
    ),
    combine: (subjectQueries) => {
      const result = new Map<
        string,
        { lessonIds: Set<string>; subject: Subject; lastLessonId: string | null }
      >();

      let isLoading = false;
      let isError = false;

      for (const subjectQuery of subjectQueries) {
        if (subjectQuery.isLoading) {
          isLoading = true;
        }
        if (subjectQuery.isError) {
          isError = true;
        }

        for (const entry of subjectQuery.data ?? []) {
          const existing = result.get(entry.subject.id);
          if (existing) {
            for (const id of entry.lessonIds) {
              existing.lessonIds.add(id);
            }
            if (entry.lastLessonId) {
              existing.lastLessonId = entry.lastLessonId;
            }
          } else {
            result.set(entry.subject.id, {
              lessonIds: new Set(entry.lessonIds),
              subject: entry.subject,
              lastLessonId: entry.lastLessonId,
            });
          }
        }
      }

      const subjectEntries: UserSubjectProgressEntry[] = Array.from(
        result.values(),
        ({ lessonIds: ids, subject, lastLessonId }) => ({
          lessonIds: [...ids],
          subject,
          lastLessonId,
        }),
      );

      return {
        subjectEntries,
        isLoading,
        isError,
      };
    },
  });
};

export default useSubjectsGroupedByLessonIds;
