"use client";

import { CatalogHeroBanner } from "@/features/courses/components/subjects/catalog-visual-banners";
import { ContinueLearningCard } from "@/features/courses/components/subjects/continue-learning-card";
import { SubjectCatalogCard } from "@/features/courses/components/subjects/subject-catalog-card";
import {
  StandaloneTrackCard,
  TrackCatalogCard,
} from "@/features/courses/components/subjects/track-catalog-card";
import {
  DEFAULT_SUBJECT_CATALOG_FILTERS,
  extractSubjectCatalogFacets,
  filterAndSortSubjects,
  getRelatedSubjects,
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
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Surface } from "@/shared/components/ui/surface";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { Course } from "@/shared/types/course/course.interface";
import type { Subject } from "@/shared/types/course/subject.interface";
import {
  ArrowRight,
  ArrowUpDown,
  Compass,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

interface SubjectCatalogProps {
  subjects: Subject[];
  courses: Course[];
}

const PAGE_SIZE = 16;

const STATUS_TABS: ReadonlyArray<{
  value: ProgressStatusFilter;
  label: string;
}> = [
  { value: "all", label: "Todos" },
  { value: "not_started", label: "Não iniciados" },
  { value: "in_progress", label: "Em andamento" },
  { value: "completed", label: "Concluídos" },
];

const DURATION_OPTIONS: ReadonlyArray<{
  value: SubjectDurationFilter;
  label: string;
}> = [
  { value: "all", label: "Qualquer duração" },
  { value: "short", label: "Até 5h" },
  { value: "medium", label: "5h a 15h" },
  { value: "long", label: "15h+" },
];

const DURATION_LABELS: Record<Exclude<SubjectDurationFilter, "all">, string> = {
  short: "Até 5h",
  medium: "5h a 15h",
  long: "15h+",
};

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
  const trackNameBySlug = useMemo(
    () => new Map(facets.tracks.map((item) => [item.slug, item.name])),
    [facets.tracks],
  );

  const [filters, setFilters] = useState<SubjectCatalogFilters>(() =>
    buildInitialFilters(searchParams, validCategories, validTrackSlugs),
  );
  const [filtersPanelOpen, setFiltersPanelOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const { getSubjectLessonProgress, getSubjectResumeLessonId } =
    useUserSubjectLessonProgress();

  const getProgressInfo = useCallback(
    (subject: Subject) => getSubjectLessonProgress(subject.id, subject.lessons),
    [getSubjectLessonProgress],
  );

  const { inProgressItems, standaloneCount } = useMemo(() => {
    const inProgress: Array<{
      subject: Subject;
      completed: number;
      total: number;
      percentage: number;
      suggestedNext: Subject | null;
    }> = [];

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
          suggestedNext: getRelatedSubjects(subject, subjects, 1)[0] ?? null,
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
  }, [subjects, getProgressInfo]);

  const filteredSubjects = useMemo(
    () => filterAndSortSubjects(subjects, filters, getProgressInfo),
    [subjects, filters, getProgressInfo],
  );

  const extraFilterCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.duration !== "all" ? 1 : 0) +
    (filters.origin !== "all" ? 1 : 0);

  const hasActiveFilters =
    extraFilterCount > 0 ||
    filters.query.trim().length > 0 ||
    filters.status !== "all" ||
    filters.sort !== "name-asc";

  const updateFilters = useCallback(
    (updater: (prev: SubjectCatalogFilters) => SubjectCatalogFilters) => {
      setFilters(updater);
      setVisibleCount(PAGE_SIZE);
    },
    [],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_SUBJECT_CATALOG_FILTERS);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleFilterTrackAndScroll = useCallback(
    (origin: SubjectOriginFilter) => {
      updateFilters((prev) => ({
        ...prev,
        origin: prev.origin === origin ? "all" : origin,
        category: "all",
      }));
      document
        .getElementById("todos-os-cursos")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [updateFilters],
  );

  const activeExtraPills = useMemo(() => {
    const pills: Array<{ key: string; label: string; onRemove: () => void }> =
      [];

    if (filters.origin !== "all") {
      pills.push({
        key: "origin",
        label:
          filters.origin === "standalone"
            ? "Cursos livres e Especializações"
            : (trackNameBySlug.get(filters.origin) ?? filters.origin),
        onRemove: () => updateFilters((prev) => ({ ...prev, origin: "all" })),
      });
    }
    if (filters.category !== "all") {
      pills.push({
        key: "category",
        label: filters.category,
        onRemove: () => updateFilters((prev) => ({ ...prev, category: "all" })),
      });
    }
    if (filters.duration !== "all") {
      pills.push({
        key: "duration",
        label: DURATION_LABELS[filters.duration],
        onRemove: () => updateFilters((prev) => ({ ...prev, duration: "all" })),
      });
    }

    return pills;
  }, [filters, trackNameBySlug, updateFilters]);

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

  const visibleSubjects = filteredSubjects.slice(0, visibleCount);
  const remainingCount = filteredSubjects.length - visibleSubjects.length;
  const totalTrackCards = courses.length + (standaloneCount > 0 ? 1 : 0);

  return (
    <div className="flex w-full flex-col bg-background/60">
      {/* 1. Full-bleed hero banner */}
      <CatalogHeroBanner totalSubjects={subjects.length} />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-9 px-4 py-7 sm:px-6 sm:py-8">
        {/* 2. Continue Learning (only when user has active progress) */}
      {inProgressItems.length > 0 ? (
        <section aria-labelledby="continue-estudando" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="continue-estudando"
              className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              Continue estudando
            </h2>
            {inProgressItems.length > 2 ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  updateFilters((prev) => ({ ...prev, status: "in_progress" }))
                }
              >
                {`Ver todos (${inProgressItems.length})`}
              </Button>
            ) : null}
          </div>

          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              inProgressItems.length >= 2 && "lg:grid-cols-2",
            )}
          >
            {inProgressItems.slice(0, 2).map((item) => (
              <ContinueLearningCard
                key={item.subject.id}
                subject={item.subject}
                completed={item.completed}
                total={item.total}
                percentage={item.percentage}
                resumeLessonId={getSubjectResumeLessonId(item.subject)}
                suggestedNext={item.suggestedNext}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* 3. Clean Learning Tracks (photo-first cards) */}
      {totalTrackCards > 0 ? (
        <section
          id="trilhas-de-formacao"
          aria-labelledby="trilhas-heading"
          className="scroll-mt-20 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2
                id="trilhas-heading"
                className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
              >
                Trilhas de formação
              </h2>
              <Badge variant="secondary" className="tabular-nums">
                {totalTrackCards}
              </Badge>
            </div>

            <Button variant="ghost" size="xs" asChild>
              <Link href={routes.curriculum()}>
                <span>Ver grades</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div
            className={cn(
              "grid grid-cols-1 gap-4 md:grid-cols-2",
              totalTrackCards >= 3 && "lg:grid-cols-3",
            )}
          >
            {courses.map((course) => (
              <TrackCatalogCard
                key={course.id}
                course={course}
                isActiveFilter={filters.origin === course.slug}
                onFilterTrack={handleFilterTrackAndScroll}
              />
            ))}

            {standaloneCount > 0 ? (
              <StandaloneTrackCard
                subjectsCount={standaloneCount}
                isActiveFilter={filters.origin === "standalone"}
                onFilterStandalone={() =>
                  handleFilterTrackAndScroll("standalone")
                }
              />
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 4. All Courses + single-row toolbar + 4-col grid */}
      <section
        id="todos-os-cursos"
        aria-labelledby="todos-os-cursos-heading"
        className="scroll-mt-20 space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <h2
            id="todos-os-cursos-heading"
            className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
          >
            Todos os cursos
          </h2>
          <Badge variant="secondary" className="tabular-nums">
            {filteredSubjects.length}
          </Badge>

          <Select
            value={filters.origin}
            onValueChange={(value) =>
              updateFilters((prev) => ({ ...prev, origin: value }))
            }
          >
            <SelectTrigger
              aria-label="Selecionar origem dos cursos"
              size="sm"
              className="h-7 border-transparent bg-transparent px-2 text-xs text-muted-foreground shadow-none hover:bg-muted hover:text-foreground"
            >
              <SelectValue placeholder="Todas as origens" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as origens</SelectItem>
              {facets.standaloneCount > 0 ? (
                <SelectItem value="standalone">
                  {`Cursos livres e Especializações (${facets.standaloneCount})`}
                </SelectItem>
              ) : null}
              {facets.tracks.map((track) => (
                <SelectItem key={track.slug} value={track.slug}>
                  {`${track.name} (${track.count})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Single-row Status Pills + Inline Search / Filter / Sort */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filtrar por status de progresso"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_TABS.map((tab) => {
              const isSelected = filters.status === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    updateFilters((prev) => ({ ...prev, status: tab.value }))
                  }
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "bg-secondary font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={filters.query}
                onChange={(event) => {
                  const value = event.target.value;
                  updateFilters((prev) => ({ ...prev, query: value }));
                }}
                placeholder="Buscar..."
                aria-label="Buscar cursos"
                className="h-8 bg-card pl-8 pr-7 text-xs"
              />
              {filters.query.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    updateFilters((prev) => ({ ...prev, query: "" }))
                  }
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <Button
              type="button"
              variant={
                filtersPanelOpen || extraFilterCount > 0 ? "secondary" : "ghost"
              }
              size="sm"
              onClick={() => setFiltersPanelOpen((prev) => !prev)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filtros</span>
              {extraFilterCount > 0 ? (
                <Badge
                  variant="info"
                  className="px-1.5 py-0 text-[10px] tabular-nums"
                >
                  {extraFilterCount}
                </Badge>
              ) : null}
            </Button>

            <Select
              value={filters.sort}
              onValueChange={(value) => {
                if (isValidSubjectSort(value)) {
                  updateFilters((prev) => ({ ...prev, sort: value }));
                }
              }}
            >
              <SelectTrigger
                aria-label="Ordenar cursos"
                size="sm"
                className="h-8 w-auto gap-1.5 border-transparent bg-transparent px-2.5 text-xs text-foreground shadow-none hover:bg-muted"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                <SelectValue placeholder="Ordenar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Nome (A–Z)</SelectItem>
                <SelectItem value="lessons-desc">Mais aulas</SelectItem>
                <SelectItem value="duration-asc">Menor duração</SelectItem>
                <SelectItem value="duration-desc">Maior duração</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Expandable compact filter tray */}
        {filtersPanelOpen ? (
          <Surface
            elevation="card"
            border="subtle"
            radius="xl"
            padding="sm"
            className="space-y-3"
          >
            {facets.categories.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-muted-foreground">
                  Categoria:
                </span>
                <Button
                  type="button"
                  size="xs"
                  variant={
                    filters.category === "all" ? "brand-blue" : "secondary"
                  }
                  onClick={() =>
                    updateFilters((prev) => ({ ...prev, category: "all" }))
                  }
                >
                  Todas
                </Button>
                {facets.categories.map((category) => (
                  <Button
                    key={category.name}
                    type="button"
                    size="xs"
                    variant={
                      filters.category === category.name
                        ? "brand-blue"
                        : "secondary"
                    }
                    onClick={() =>
                      updateFilters((prev) => ({
                        ...prev,
                        category:
                          prev.category === category.name
                            ? "all"
                            : category.name,
                      }))
                    }
                  >
                    <span>{category.name}</span>
                    <span className="tabular-nums opacity-75">
                      {category.count}
                    </span>
                  </Button>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-1.5 border-t border-border-subtle pt-3">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Duração:
              </span>
              {DURATION_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="xs"
                  variant={
                    filters.duration === option.value
                      ? "brand-blue"
                      : "secondary"
                  }
                  onClick={() =>
                    updateFilters((prev) => ({
                      ...prev,
                      duration: option.value,
                    }))
                  }
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </Surface>
        ) : null}

        {/* Active extra filter chips */}
        {activeExtraPills.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeExtraPills.map((pill) => (
              <Button
                key={pill.key}
                type="button"
                variant="secondary"
                size="xs"
                onClick={pill.onRemove}
              >
                <span>{pill.label}</span>
                <X className="h-3 w-3" />
              </Button>
            ))}
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleResetFilters}
              >
                <RotateCcw className="h-3 w-3" />
                <span>Limpar filtros</span>
              </Button>
            ) : null}
          </div>
        ) : null}

        {/* 4-column Course Grid */}
        {filteredSubjects.length === 0 ? (
          <EmptyState
            icon={<Search />}
            title="Nenhum curso encontrado com esses filtros"
            description="Tente ajustar o termo de busca, mudar o status ou limpar os filtros ativos."
            action={
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleResetFilters}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Limpar filtros</span>
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleSubjects.map((subject) => {
                const progress = getProgressInfo(subject);
                const status = getSubjectProgressStatus(
                  progress.completed,
                  progress.total,
                );
                const resumeLessonId = getSubjectResumeLessonId(subject);

                return (
                  <SubjectCatalogCard
                    key={subject.id}
                    subject={subject}
                    total={progress.total}
                    percentage={progress.percentage}
                    status={status}
                    resumeLessonId={resumeLessonId}
                  />
                );
              })}
            </div>

              {remainingCount > 0 ? (
                <div className="flex justify-center pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  >
                    {`Carregar mais cursos (${Math.min(PAGE_SIZE, remainingCount)} de ${remainingCount} restantes)`}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default SubjectCatalog;
