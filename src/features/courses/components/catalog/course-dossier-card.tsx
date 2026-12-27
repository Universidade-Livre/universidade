"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { CourseDossierStageSection } from "@/features/courses/components/catalog/dossier/course-dossier-stage-section";
import { CourseDossierStageSidebar } from "@/features/courses/components/catalog/dossier/course-dossier-stage-sidebar";
import type { SemesterSummary } from "@/features/courses/lib/catalog";
import { Separator } from "@/shared/components/ui/separator";
import { cn } from "@/shared/lib/utils";
import { ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { memo, type ReactNode, useCallback, useMemo, useState } from "react";

interface CourseDossierCardProps {
  courseSlug: string;
  courseName: string;
  header: ReactNode;
  semesterSummaries: ReadonlyArray<SemesterSummary>;
  singleCourseMode?: boolean;
}

export const CourseDossierCard = memo(
  ({
    courseSlug,
    courseName,
    header,
    semesterSummaries,
    singleCourseMode = false,
  }: CourseDossierCardProps) => {
    const theme = useMemo(
      () => getCourseVisualTheme(courseSlug),
      [courseSlug],
    );

    const [selectedSemesterNumber, setSelectedSemesterNumber] = useState<number>(
      semesterSummaries[0]?.semester.number ?? 1,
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

    const expandToggleAction =
      semesterSummaries.length > 1 ? (
        <button
          type="button"
          onClick={handleToggleShowAll}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-accent"
        >
          {showAllStages ? (
            <>
              <ChevronsDownUp className="h-3.5 w-3.5" />
              <span>Mostrar uma etapa</span>
            </>
          ) : (
            <>
              <ChevronsUpDown className="h-3.5 w-3.5" />
              <span>{`Expandir todas (${semesterSummaries.length})`}</span>
            </>
          )}
        </button>
      ) : undefined;

    return (
      <article
        id={`curso-${courseSlug}`}
        className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-card"
      >
        {header}

        <Separator
          className={cn("data-[orientation=horizontal]:h-0.5", theme.accentBar)}
        />

        {semesterSummaries.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)]">
            <CourseDossierStageSidebar
              courseName={courseName}
              theme={theme}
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
                    courseSlug={courseSlug}
                    semesterSummary={semesterSummary}
                    singleCourseMode={singleCourseMode}
                    headerAction={index === 0 ? expandToggleAction : undefined}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </article>
    );
  },
);

export default CourseDossierCard;
