"use client";

import { CourseCurriculumFilters } from "@/features/progress/components/workspace/dashboard/course-curriculum-filters";
import { CourseSemesterSection } from "@/features/progress/components/workspace/dashboard/course-semester-section";
import { useCourseCurriculumFilters } from "@/features/progress/hooks/use-course-curriculum-filters";
import type { CourseProgressSummary } from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { BookOpen } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { memo, Suspense, useEffect } from "react";

const EMPTY_STATE_ICON = <BookOpen />;

const StageParamSync = ({
  validSemesterNumbers,
  onSync,
}: {
  validSemesterNumbers: ReadonlySet<number>;
  onSync: (semesterNumber: number | null, hasEtapaParam: boolean) => void;
}) => {
  const searchParams = useSearchParams();
  const rawEtapa = searchParams.get("etapa");

  useEffect(() => {
    if (!rawEtapa) {
      onSync(null, false);
      return;
    }

    const parsedStage = Number(rawEtapa);
    onSync(
      Number.isInteger(parsedStage) && validSemesterNumbers.has(parsedStage)
        ? parsedStage
        : null,
      true,
    );
  }, [onSync, rawEtapa, validSemesterNumbers]);

  return null;
};

interface CourseCurriculumSectionProps {
  summary: CourseProgressSummary;
  getSubjectResumeLessonId: (subject: {
    id: string;
    firstLessonId: string | null;
  }) => string | null;
  activeTabClass: string;
}

export const CourseCurriculumSection = memo(
  ({
    summary,
    getSubjectResumeLessonId,
    activeTabClass,
  }: CourseCurriculumSectionProps) => {
    const {
      selectedSemester,
      statusFilter,
      query,
      validSemesterNumbers,
      semesterTabs,
      filteredSemesters,
      hasActiveFilters,
      syncStageParam,
      selectSemester,
      setStatusFilter,
      setQuery,
      resetFilters,
    } = useCourseCurriculumFilters(summary);

    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 sm:px-8">
        <Suspense fallback={null}>
          <StageParamSync
            validSemesterNumbers={validSemesterNumbers}
            onSync={syncStageParam}
          />
        </Suspense>

        <CourseCurriculumFilters
          semesterTabs={semesterTabs}
          selectedSemester={selectedSemester}
          statusFilter={statusFilter}
          query={query}
          activeTabClass={activeTabClass}
          onSelectSemester={selectSemester}
          onSelectStatus={setStatusFilter}
          onQueryChange={setQuery}
        />

        <div className="space-y-8 pt-6 pb-8">
          {filteredSemesters.length === 0 ? (
            <EmptyState
              icon={EMPTY_STATE_ICON}
              title="Nenhuma disciplina encontrada com esses filtros"
              description="Limpe os filtros para visualizar todas as matérias do curso novamente."
              action={
                hasActiveFilters && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetFilters}
                  >
                    Mostrar curso inteiro
                  </Button>
                )
              }
            />
          ) : (
            filteredSemesters.map((semesterEntry) => (
              <CourseSemesterSection
                key={semesterEntry.semester.id}
                semesterEntry={semesterEntry}
                getSubjectResumeLessonId={getSubjectResumeLessonId}
              />
            ))
          )}
        </div>
      </div>
    );
  },
);
