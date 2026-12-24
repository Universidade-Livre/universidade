"use client";

import { CourseCurriculumFilters } from "@/features/progress/components/workspace/dashboard/course-curriculum-filters";
import { CourseSemesterSection } from "@/features/progress/components/workspace/dashboard/course-semester-section";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import {
  buildCourseProgressSummary,
  filterCourseProgressSemesters,
  type ProgressStatusFilter,
} from "@/features/progress/lib/course-progress";
import { Button } from "@/shared/components/ui/button";
import type { Course } from "@/shared/types/course/course.interface";
import { BookOpen } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  memo,
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";

const EMPTY_STATE_HEADER = (
  <>
    <BookOpen className="mx-auto h-6 w-6 text-zinc-500" />
    <h2 className="mt-3 text-base font-medium text-zinc-200">
      Nenhuma disciplina encontrada com esses filtros
    </h2>
    <p className="mt-1 text-sm text-zinc-400">
      Limpe os filtros para visualizar todas as matérias do curso novamente.
    </p>
  </>
);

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
  course: Course;
  activeTabClass: string;
}

export const CourseCurriculumSection = memo(
  ({ course, activeTabClass }: CourseCurriculumSectionProps) => {
    const router = useRouter();
    const pathname = usePathname();
    const { getSubjectLessonProgress, getSubjectResumeLessonId } =
      useUserSubjectLessonProgress();

    const [selectedSemester, setSelectedSemester] = useState<number | null>(
      null,
    );
    const [hasEtapaParam, setHasEtapaParam] = useState(false);
    const [statusFilter, setStatusFilter] =
      useState<ProgressStatusFilter>("all");
    const [query, setQuery] = useState("");
    const deferredQuery = useDeferredValue(query);

    const validSemesterNumbers = useMemo(
      () => new Set(course.semesters.map((semester) => semester.number)),
      [course.semesters],
    );

    const handleSyncStageParam = useCallback(
      (semesterNumber: number | null, hasParam: boolean) => {
        setSelectedSemester(semesterNumber);
        setHasEtapaParam(hasParam);
      },
      [],
    );

    const selectSemester = useCallback(
      (semesterNumber: number | null) => {
        setSelectedSemester(semesterNumber);
        if (semesterNumber === null && hasEtapaParam) {
          router.replace(pathname, { scroll: false });
        }
      },
      [hasEtapaParam, pathname, router],
    );

    const resetFilters = useCallback(() => {
      setStatusFilter("all");
      selectSemester(null);
      setQuery("");
    }, [selectSemester]);

    const summary = useMemo(
      () => buildCourseProgressSummary(course, getSubjectLessonProgress),
      [course, getSubjectLessonProgress],
    );

    const semesterTabs = useMemo(
      () =>
        summary.semesters.map(({ semester, percentage }) => ({
          id: semester.id,
          number: semester.number,
          percentage,
        })),
      [summary.semesters],
    );

    const filteredSemesters = useMemo(
      () =>
        filterCourseProgressSemesters(summary.semesters, {
          status: statusFilter,
          semesterNumber: selectedSemester,
          query: deferredQuery,
        }),
      [summary.semesters, statusFilter, selectedSemester, deferredQuery],
    );

    const hasActiveFilters =
      statusFilter !== "all" ||
      selectedSemester !== null ||
      query.trim().length > 0;

    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 sm:px-8">
        <Suspense fallback={null}>
          <StageParamSync
            validSemesterNumbers={validSemesterNumbers}
            onSync={handleSyncStageParam}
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
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 p-8 text-center">
              {EMPTY_STATE_HEADER}
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilters}
                  className="mt-4 cursor-pointer border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800"
                >
                  Mostrar curso inteiro
                </Button>
              ) : null}
            </div>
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
