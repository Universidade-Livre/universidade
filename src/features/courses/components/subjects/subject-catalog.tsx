"use client";

import { CatalogFiltersProvider } from "@/features/courses/components/subjects/catalog/catalog-filters-context";
import { CatalogResultsGrid } from "@/features/courses/components/subjects/catalog/catalog-results-grid";
import { CatalogToolbar } from "@/features/courses/components/subjects/catalog/catalog-toolbar";
import { ContinueLearningSection } from "@/features/courses/components/subjects/catalog/continue-learning-section";
import { TracksSection } from "@/features/courses/components/subjects/catalog/tracks-section";
import {
  SUBJECT_CATALOG_PAGE_SIZE,
  useSubjectCatalog,
} from "@/features/courses/hooks/use-subject-catalog";
import type { CourseTrackCardItem } from "@/features/courses/lib/catalog";
import type { Subject } from "@/shared/types/course/subject.interface";

interface SubjectCatalogProps {
  subjects: Subject[];
  courses: readonly CourseTrackCardItem[];
}

export const SubjectCatalog = ({ subjects, courses }: SubjectCatalogProps) => {
  const {
    facets,
    filters,
    inProgressItems,
    filteredCount,
    visibleItems,
    remainingCount,
    isSearchStale,
    actions,
  } = useSubjectCatalog(subjects);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col space-y-4 gap-9 px-4 py-7 sm:px-6 sm:py-8">
      <ContinueLearningSection
        items={inProgressItems}
        onViewAllInProgress={actions.viewAllInProgress}
      />

      <TracksSection
        courses={courses}
        standaloneCount={facets.standaloneCount}
        activeOrigin={filters.origin}
        onFilterOrigin={actions.selectTrackAndScroll}
      />

      <section
        id="todos-os-cursos"
        aria-labelledby="todos-os-cursos-heading"
        className="scroll-mt-20 space-y-4"
      >
        <CatalogFiltersProvider
          filters={filters}
          facets={facets}
          filteredCount={filteredCount}
          setFilter={actions.setFilter}
          resetFilters={actions.resetFilters}
        >
          <CatalogToolbar />
        </CatalogFiltersProvider>

        <CatalogResultsGrid
          items={visibleItems}
          remainingCount={remainingCount}
          pageSize={SUBJECT_CATALOG_PAGE_SIZE}
          isStale={isSearchStale}
          onLoadMore={actions.loadMore}
          onResetFilters={actions.resetFilters}
        />
      </section>
    </div>
  );
};

export default SubjectCatalog;
