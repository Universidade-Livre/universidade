"use client";

import { buildSidebarSemesterEntries } from "@/features/progress/lib/course-progress-summary";
import { memo, useMemo } from "react";
import type {
  CourseSemester,
  GetSubjectLessonProgress,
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
  const semesterEntries = useMemo(
    () => buildSidebarSemesterEntries(semesters, getSubjectLessonProgress),
    [semesters, getSubjectLessonProgress],
  );

  const firstSemesterNumber = semesterEntries[0]?.semester.number;

  return (
    <nav
      aria-label="Etapas e disciplinas"
      className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3"
    >
      <p className="mb-2 px-2 text-[11px] font-medium text-muted-foreground">
        Etapas curriculares
      </p>

      <ul className="space-y-1">
        {semesterEntries.map((entry) => (
          <SemesterAccordionItem
            key={`${courseSlug}-${entry.semester.id}`}
            courseSlug={courseSlug}
            entry={entry}
            defaultExpanded={entry.semester.number === firstSemesterNumber}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </nav>
  );
});
