"use client";

import type { CatalogResultItem } from "@/features/courses/components/subjects/catalog/catalog-results-grid";
import type { ContinueLearningItem } from "@/features/courses/components/subjects/catalog/continue-learning-section";
import {
  DEFAULT_SUBJECT_CATALOG_FILTERS,
  extractSubjectCatalogFacets,
  filterAndSortSubjects,
  getSubjectProgressStatus,
  parseSubjectCatalogSearchParams,
  type SubjectCatalogFilters,
  type SubjectOriginFilter,
} from "@/features/courses/lib/subject-catalog";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import type { Subject } from "@/shared/types/course/subject.interface";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useDeferredValue,
  useMemo,
  useState,
  useTransition,
} from "react";

export const SUBJECT_CATALOG_PAGE_SIZE = 16;

export interface SubjectCatalogActions {
  setFilter: <K extends keyof SubjectCatalogFilters>(
    key: K,
    value: SubjectCatalogFilters[K],
  ) => void;
  resetFilters: () => void;
  viewAllInProgress: () => void;
  selectTrackAndScroll: (origin: SubjectOriginFilter) => void;
  loadMore: () => void;
}

export const useSubjectCatalog = (subjects: readonly Subject[]) => {
  const searchParams = useSearchParams();
  const facets = useMemo(
    () => extractSubjectCatalogFacets(subjects),
    [subjects],
  );

  const validCategories = useMemo(
    () => new Set(facets.categories.map((item) => item.name)),
    [facets.categories],
  );
  const validTrackSlugs = useMemo(
    () => new Set(facets.tracks.map((item) => item.slug)),
    [facets.tracks],
  );

  const [filters, setFilters] = useState<SubjectCatalogFilters>(() =>
    parseSubjectCatalogSearchParams(
      searchParams,
      validCategories,
      validTrackSlugs,
    ),
  );
  const [visibleCount, setVisibleCount] = useState(SUBJECT_CATALOG_PAGE_SIZE);
  const [isPending, startTransition] = useTransition();

  const deferredQuery = useDeferredValue(filters.query);
  const isSearchStale = deferredQuery !== filters.query || isPending;

  const { getSubjectLessonProgress, getSubjectResumeLessonId } =
    useUserSubjectLessonProgress();

  const getProgressInfo = useCallback(
    (subject: Subject) => getSubjectLessonProgress(subject.id, subject.lessons),
    [getSubjectLessonProgress],
  );

  const inProgressItems = useMemo(() => {
    const inProgress: ContinueLearningItem[] = [];

    for (const subject of subjects) {
      const progress = getProgressInfo(subject);
      const status = getSubjectProgressStatus(
        progress.completed,
        progress.total,
      );

      if (status === "in_progress") {
        inProgress.push({
          subject,
          completed: progress.completed,
          total: progress.total,
          percentage: progress.percentage,
          resumeLessonId: getSubjectResumeLessonId(subject),
        });
      }
    }

    inProgress.sort(
      (a, b) =>
        b.percentage - a.percentage ||
        a.subject.name.localeCompare(b.subject.name, "pt-BR"),
    );

    return inProgress;
  }, [subjects, getProgressInfo, getSubjectResumeLessonId]);

  const effectiveFilters = useMemo<SubjectCatalogFilters>(
    () => ({ ...filters, query: deferredQuery }),
    [filters, deferredQuery],
  );

  const filteredSubjects = useMemo(
    () => filterAndSortSubjects(subjects, effectiveFilters, getProgressInfo),
    [subjects, effectiveFilters, getProgressInfo],
  );

  const visibleItems = useMemo<CatalogResultItem[]>(
    () =>
      filteredSubjects.slice(0, visibleCount).map((subject) => {
        const progress = getProgressInfo(subject);
        return {
          subject,
          total: progress.total,
          percentage: progress.percentage,
          status: getSubjectProgressStatus(progress.completed, progress.total),
          resumeLessonId: getSubjectResumeLessonId(subject),
        };
      }),
    [filteredSubjects, visibleCount, getProgressInfo, getSubjectResumeLessonId],
  );

  const setFilter = useCallback(
    <K extends keyof SubjectCatalogFilters>(
      key: K,
      value: SubjectCatalogFilters[K],
    ) => {
      if (key === "query") {
        setFilters((prev) => ({ ...prev, query: value as string }));
        setVisibleCount(SUBJECT_CATALOG_PAGE_SIZE);
        return;
      }

      startTransition(() => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setVisibleCount(SUBJECT_CATALOG_PAGE_SIZE);
      });
    },
    [],
  );

  const resetFilters = useCallback(() => {
    startTransition(() => {
      setFilters(DEFAULT_SUBJECT_CATALOG_FILTERS);
      setVisibleCount(SUBJECT_CATALOG_PAGE_SIZE);
    });
  }, []);

  const viewAllInProgress = useCallback(() => {
    startTransition(() => {
      setFilters((prev) => ({ ...prev, status: "in_progress" }));
      setVisibleCount(SUBJECT_CATALOG_PAGE_SIZE);
    });
  }, []);

  const selectTrackAndScroll = useCallback((origin: SubjectOriginFilter) => {
    startTransition(() => {
      setFilters((prev) => ({
        ...prev,
        origin: prev.origin === origin ? "all" : origin,
        category: "all",
      }));
      setVisibleCount(SUBJECT_CATALOG_PAGE_SIZE);
    });
    document
      .getElementById("todos-os-cursos")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const loadMore = useCallback(() => {
    startTransition(() => {
      setVisibleCount((prev) => prev + SUBJECT_CATALOG_PAGE_SIZE);
    });
  }, []);

  const actions = useMemo<SubjectCatalogActions>(
    () => ({
      setFilter,
      resetFilters,
      viewAllInProgress,
      selectTrackAndScroll,
      loadMore,
    }),
    [
      setFilter,
      resetFilters,
      viewAllInProgress,
      selectTrackAndScroll,
      loadMore,
    ],
  );

  return {
    facets,
    filters,
    inProgressItems,
    filteredCount: filteredSubjects.length,
    visibleItems,
    remainingCount: filteredSubjects.length - visibleItems.length,
    isSearchStale,
    actions,
  };
};
