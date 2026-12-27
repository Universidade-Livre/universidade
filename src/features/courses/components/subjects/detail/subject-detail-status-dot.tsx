"use client";

import { getSubjectProgressStatus } from "@/features/courses/lib/subject-catalog";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { StatusDot } from "@/shared/components/ui/badge";
import { useMemo } from "react";

interface SubjectDetailStatusDotProps {
  lessonIds: readonly string[];
}

export const SubjectDetailStatusDot = ({
  lessonIds,
}: SubjectDetailStatusDotProps) => {
  const { completedLessonIdSet } = useUserLessonProgress();

  const status = useMemo(() => {
    const subjectProgress = computeSubjectProgressFromLessons(
      lessonIds.map((id) => ({ id })),
      completedLessonIdSet,
    );
    return getSubjectProgressStatus(
      subjectProgress.completed,
      subjectProgress.total,
    );
  }, [lessonIds, completedLessonIdSet]);

  if (status === "completed") {
    return <StatusDot tone="success">Concluída</StatusDot>;
  }

  if (status === "in_progress") {
    return <StatusDot tone="info">Em andamento</StatusDot>;
  }

  return null;
};
