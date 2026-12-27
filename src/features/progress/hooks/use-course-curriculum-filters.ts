"use client";

import {
  filterCourseProgressSemesters,
  type CourseProgressSummary,
  type ProgressStatusFilter,
} from "@/features/progress/lib/course-progress";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useDeferredValue, useMemo, useState } from "react";

export const useCourseCurriculumFilters = (summary: CourseProgressSummary) => {
  const router = useRouter();
  const pathname = usePathname();

  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const [hasEtapaParam, setHasEtapaParam] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ProgressStatusFilter>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const validSemesterNumbers = useMemo(
    () => new Set(summary.semesters.map(({ semester }) => semester.number)),
    [summary.semesters],
  );

  const syncStageParam = useCallback(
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

  return {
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
  };
};
