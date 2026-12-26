"use client";

import { CatalogHeroBanner } from "@/features/courses/components/subjects/catalog-visual-banners";
import {
  CatalogResultsGrid,
  type CatalogResultItem,
} from "@/features/courses/components/subjects/catalog/catalog-results-grid";
import { CatalogToolbar } from "@/features/courses/components/subjects/catalog/catalog-toolbar";
import {
  ContinueLearningSection,
  type ContinueLearningItem,
} from "@/features/courses/components/subjects/catalog/continue-learning-section";
import { TracksSection } from "@/features/courses/components/subjects/catalog/tracks-section";
import {
  DEFAULT_SUBJECT_CATALOG_FILTERS,
  extractSubjectCatalogFacets,
  filterAndSortSubjects,
  getSubjectProgressStatus,
  isValidSubjectDuration,
  isValidSubjectSort,
  isValidSubjectStatus,
  type SubjectCatalogFilters,
  type SubjectDurationFilter,
  type SubjectOriginFilter,
  type SubjectSortOption,
} from "@/features/courses/lib/subject-catalog";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { EmptyState } from "@/shared/components/ui/empty-state";
import type { Course } from "@/shared/types/course/course.interface";
import type { Subject } from "@/shared/types/course/subject.interface";
import { Compass } from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useDeferredValue,
  useMemo,
  useState,
  useTransition,
} from "react";

interface SubjectCatalogProps {
  subjects: Subject[];
  courses: Course[];
}

const PAGE_SIZE = 16;

const buildInitialFilters = (
  searchParams: ReturnType<typeof useSearchParams>,
  validCategories: ReadonlySet<string>,
  validTrackSlugs: ReadonlySet<string>,
): SubjectCatalogFilters => {
  const query = searchParams.get("q") ?? "";
  const rawCategory = searchParams.get("categoria");
  const category =
    rawCategory && validCategories.has(rawCategory) ? rawCategory : "all";

  const rawOrigin = searchParams.get("trilha");
  const origin: SubjectOriginFilter =
    rawOrigin === "standalone" || (rawOrigin && validTrackSlugs.has(rawOrigin))
      ? rawOrigin
      : "all";

  const rawDuration = searchParams.get("duracao");
  const duration: SubjectDurationFilter =
    rawDuration && isValidSubjectDuration(rawDuration) ? rawDuration : "all";

  const rawStatus = searchParams.get("status");
  const status: ProgressStatusFilter =
    rawStatus && isValidSubjectStatus(rawStatus) ? rawStatus : "all";

  const rawSort = searchParams.get("ordem");
  const sort: SubjectSortOption =
    rawSort && isValidSubjectSort(rawSort) ? rawSort : "name-asc";

  return { query, category, origin, duration, status, sort };
};

export const SubjectCatalog = ({ subjects, courses }: SubjectCatalogProps) => {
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
    buildInitialFilters(searchParams, validCategories, validTrackSlugs),
  );
  const [filtersPanelOpen, setFiltersPanelOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isPending, startTransition] = useTransition();

  const deferredQuery = useDeferredValue(filters.query);
  const isSearchStale = deferredQuery !== filters.query || isPending;

  const { getSubjectLessonProgress, getSubjectResumeLessonId } =
    useUserSubjectLessonProgress();

  const getProgressInfo = useCallback(
    (subject: Subject) => getSubjectLessonProgress(subject.id, subject.lessons),
    [getSubjectLessonProgress],
  );

  const { inProgressItems, standaloneCount } = useMemo(() => {
    const inProgress: ContinueLearningItem[] = [];
    let standalone = 0;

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

      if (subject.tracks.length === 0) {
        standalone += 1;
      }
    }

    inProgress.sort(
      (a, b) =>
        b.percentage - a.percentage ||
        a.subject.name.localeCompare(b.subject.name, "pt-BR"),
    );

    return {
      inProgressItems: inProgress,
      standaloneCount: standalone,
    };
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

  const updateFiltersInTransition = useCallback(
    (updater: (prev: SubjectCatalogFilters) => SubjectCatalogFilters) => {
      startTransition(() => {
        setFilters(updater);
        setVisibleCount(PAGE_SIZE);
      });
    },
    [],
  );

  const handleQueryChange = useCallback((query: string) => {
    setFilters((prev) => ({ ...prev, query }));
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleOriginChange = useCallback(
    (origin: SubjectOriginFilter) => {
      updateFiltersInTransition((prev) => ({ ...prev, origin }));
    },
    [updateFiltersInTransition],
  );

  const handleCategoryChange = useCallback(
    (category: string) => {
      updateFiltersInTransition((prev) => ({ ...prev, category }));
    },
    [updateFiltersInTransition],
  );

  const handleDurationChange = useCallback(
    (duration: SubjectDurationFilter) => {
      updateFiltersInTransition((prev) => ({ ...prev, duration }));
    },
    [updateFiltersInTransition],
  );

  const handleStatusChange = useCallback(
    (status: ProgressStatusFilter) => {
      updateFiltersInTransition((prev) => ({ ...prev, status }));
    },
    [updateFiltersInTransition],
  );

  const handleSortChange = useCallback(
    (sort: SubjectSortOption) => {
      updateFiltersInTransition((prev) => ({ ...prev, sort }));
    },
    [updateFiltersInTransition],
  );

  const handleResetFilters = useCallback(() => {
    updateFiltersInTransition(() => DEFAULT_SUBJECT_CATALOG_FILTERS);
  }, [updateFiltersInTransition]);

  const handleToggleFiltersPanel = useCallback(() => {
    setFiltersPanelOpen((prev) => !prev);
  }, []);

  const handleViewAllInProgress = useCallback(() => {
    updateFiltersInTransition((prev) => ({ ...prev, status: "in_progress" }));
  }, [updateFiltersInTransition]);

  const handleFilterTrackAndScroll = useCallback(
    (origin: SubjectOriginFilter) => {
      updateFiltersInTransition((prev) => ({
        ...prev,
        origin: prev.origin === origin ? "all" : origin,
        category: "all",
      }));
      document
        .getElementById("todos-os-cursos")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [updateFiltersInTransition],
  );

  const handleLoadMore = useCallback(() => {
    startTransition(() => {
      setVisibleCount((prev) => prev + PAGE_SIZE);
    });
  }, []);

  if (subjects.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={<Compass />}
          title="Nenhum curso encontrado no catálogo"
          description="Execute pnpm setup para aplicar o contrato e popular o banco de dados local."
        />
      </div>
    );
  }

  const remainingCount = filteredSubjects.length - visibleItems.length;

  return (
    <div className="flex w-full flex-col bg-background">
      <CatalogHeroBanner totalSubjects={subjects.length} />

      <div className="mx-auto flex w-full max-w-7xl flex-col space-y-4 gap-9 px-4 py-7 sm:px-6 sm:py-8">
        <ContinueLearningSection
          items={inProgressItems}
          onViewAllInProgress={handleViewAllInProgress}
        />

        <TracksSection
          courses={courses}
          standaloneCount={standaloneCount}
          activeOrigin={filters.origin}
          onFilterOrigin={handleFilterTrackAndScroll}
        />

        <section
          id="todos-os-cursos"
          aria-labelledby="todos-os-cursos-heading"
          className="scroll-mt-20 space-y-4"
        >
          <CatalogToolbar
            filteredCount={filteredSubjects.length}
            filters={filters}
            standaloneCount={facets.standaloneCount}
            tracks={facets.tracks}
            categories={facets.categories}
            filtersPanelOpen={filtersPanelOpen}
            onToggleFiltersPanel={handleToggleFiltersPanel}
            onQueryChange={handleQueryChange}
            onOriginChange={handleOriginChange}
            onCategoryChange={handleCategoryChange}
            onDurationChange={handleDurationChange}
            onStatusChange={handleStatusChange}
            onSortChange={handleSortChange}
            onResetFilters={handleResetFilters}
          />

          <CatalogResultsGrid
            items={visibleItems}
            remainingCount={remainingCount}
            pageSize={PAGE_SIZE}
            isStale={isSearchStale}
            onLoadMore={handleLoadMore}
            onResetFilters={handleResetFilters}
          />
        </section>
      </div>
    </div>
  );
};

export default SubjectCatalog;
