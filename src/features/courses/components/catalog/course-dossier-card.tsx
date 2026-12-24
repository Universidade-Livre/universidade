"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { CourseDossierHeader } from "@/features/courses/components/catalog/dossier/course-dossier-header";
import { CourseDossierStageSection } from "@/features/courses/components/catalog/dossier/course-dossier-stage-section";
import { CourseDossierStageSidebar } from "@/features/courses/components/catalog/dossier/course-dossier-stage-sidebar";
import {
  CourseSummary,
  summarizeSemester,
} from "@/features/courses/lib/catalog";
import { Separator } from "@/shared/components/ui/separator";
import { cn } from "@/shared/lib/utils";
import { memo, useCallback, useMemo, useState } from "react";

interface CourseDossierCardProps {
  summary: CourseSummary;
  singleCourseMode?: boolean;
}

export const CourseDossierCard = memo(
  ({ summary, singleCourseMode = false }: CourseDossierCardProps) => {
    const { course } = summary;
    const theme = getCourseVisualTheme(course.slug);
    const semesterSummaries = useMemo(
      () => course.semesters.map(summarizeSemester),
      [course.semesters],
    );

    const [selectedSemesterNumber, setSelectedSemesterNumber] = useState<number>(
      course.semesters[0]?.number ?? 1,
    );
    const [showAllStages, setShowAllStages] = useState(false);

    const handleToggleShowAll = useCallback(() => {
      setShowAllStages((prev) => !prev);
    }, []);

    const handleSelectSemester = useCallback((semesterNumber: number) => {
      setShowAllStages(false);
      setSelectedSemesterNumber(semesterNumber);
    }, []);

    const activeSemesterSummary = useMemo(
      () =>
        semesterSummaries.find(
          (s) => s.semester.number === selectedSemesterNumber,
        ) ?? semesterSummaries[0],
      [semesterSummaries, selectedSemesterNumber],
    );

    const visibleSemesters = useMemo(
      () =>
        showAllStages
          ? semesterSummaries
          : activeSemesterSummary
            ? [activeSemesterSummary]
            : [],
      [showAllStages, semesterSummaries, activeSemesterSummary],
    );

    return (
      <article
        id={`curso-${course.slug}`}
        className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/90 shadow-xl shadow-black/30"
      >
        <CourseDossierHeader
          summary={summary}
          singleCourseMode={singleCourseMode}
        />

        <Separator
          className={cn("data-[orientation=horizontal]:h-0.5", theme.accentBar)}
        />

        {semesterSummaries.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)]">
            <CourseDossierStageSidebar
              courseSlug={course.slug}
              courseName={course.name}
              semesterSummaries={semesterSummaries}
              activeSemesterNumber={activeSemesterSummary?.semester.number}
              showAllStages={showAllStages}
              onSelectSemester={handleSelectSemester}
              onToggleShowAll={handleToggleShowAll}
            />

            <div className="p-5 sm:p-7">
              <div className="space-y-10">
                {visibleSemesters.map((semesterSummary, index) => (
                  <CourseDossierStageSection
                    key={semesterSummary.semester.id}
                    courseSlug={course.slug}
                    semesterSummary={semesterSummary}
                    showExpandToggle={index === 0}
                    totalSemesters={semesterSummaries.length}
                    showAllStages={showAllStages}
                    singleCourseMode={singleCourseMode}
                    onToggleShowAll={handleToggleShowAll}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </article>
    );
  },
);

export default CourseDossierCard;
