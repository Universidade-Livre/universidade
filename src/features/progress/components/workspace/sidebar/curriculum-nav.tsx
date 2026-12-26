"use client";

import { computeSemesterProgress } from "@/features/progress/lib/course-progress-summary";
import { memo, useMemo } from "react";
import type {
  CourseSemester,
  GetSubjectLessonProgress,
  SemesterEntry,
  SubjectLessonProgress,
} from "./course-workspace-sidebar.types";
import { SemesterAccordionItem } from "./semester-item";

interface CurriculumNavProps {
  courseSlug: string;
  semesters: CourseSemester[];
  getSubjectLessonProgress: GetSubjectLessonProgress;
  onNavigate?: () => void;
}

export const CurriculumNav = memo(function CurriculumNav({
  courseSlug,
  semesters,
  getSubjectLessonProgress,
  onNavigate,
}: CurriculumNavProps) {
  const orderedSemesters = useMemo<CourseSemester[]>(
    () =>
      [...semesters]
        .sort((a, b) => a.number - b.number)
        .map((semester) => ({
          ...semester,
          subjects: [...semester.subjects].sort((a, b) => a.number - b.number),
        })),
    [semesters],
  );

  const semesterEntries = useMemo<SemesterEntry[]>(
    () =>
      orderedSemesters.map((semester) => {
        const progressBySubjectId = new Map<
          Parameters<GetSubjectLessonProgress>[0],
          SubjectLessonProgress
        >();

        const getCachedProgress: GetSubjectLessonProgress = (
          subjectId,
          lessons,
        ) => {
          const cached = progressBySubjectId.get(subjectId);
          if (cached !== undefined) {
            return cached;
          }
          const computed = getSubjectLessonProgress(subjectId, lessons);
          progressBySubjectId.set(subjectId, computed);
          return computed;
        };

        const metrics = computeSemesterProgress(semester, getCachedProgress);
        const subjects = semester.subjects.map((subject) => {
          const progress =
            progressBySubjectId.get(subject.id) ??
            getSubjectLessonProgress(subject.id, subject.lessons);

          return {
            subject,
            completed: progress.completed,
            total: progress.total,
          };
        });

        return { semester, metrics, subjects };
      }),
    [orderedSemesters, getSubjectLessonProgress],
  );

  const firstSemesterNumber = orderedSemesters[0]?.number;

  return (
    <nav
      aria-label="Etapas e disciplinas"
      className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3"
    >
      <p className="mb-2 px-2 text-[11px] font-medium text-muted-foreground">
        Etapas curriculares
      </p>

      <ul className="space-y-1">
        {semesterEntries.map(({ semester, metrics, subjects }) => {
          const isComplete =
            metrics.totalLessons > 0 &&
            metrics.completedLessons >= metrics.totalLessons;

          return (
            <SemesterAccordionItem
              key={`${courseSlug}-${semester.id}`}
              courseSlug={courseSlug}
              semesterNumber={semester.number}
              defaultExpanded={semester.number === firstSemesterNumber}
              completedSubjects={metrics.completedSubjects}
              totalSubjects={metrics.totalSubjects}
              isComplete={isComplete}
              subjects={subjects}
              onNavigate={onNavigate}
            />
          );
        })}
      </ul>
    </nav>
  );
});