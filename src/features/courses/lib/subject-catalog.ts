import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { routes } from "@/shared/lib/routes";
import type { Subject } from "@/shared/types/course/subject.interface";

export const getSubjectOriginLabel = (
  subject: Pick<Subject, "tracks">,
): string => {
  if (subject.tracks.length === 0) {
    return "Curso livre";
  }

  const primaryTrack = subject.tracks[0];
  return (
    primaryTrack?.course.alternativeName ||
    primaryTrack?.course.name ||
    "Curso"
  );
};

export const getSubjectActionHref = (
  subject: Pick<Subject, "slug" | "firstLessonId">,
  resumeLessonId?: string | null,
): string => {
  const targetLessonId = resumeLessonId ?? subject.firstLessonId;
  return targetLessonId
    ? routes.lesson(targetLessonId)
    : routes.subject(subject.slug);
};

export type SubjectOriginFilter = "all" | "standalone" | (string & {});

export type SubjectDurationFilter = "all" | "short" | "medium" | "long";

export type SubjectSortOption =
  | "name-asc"
  | "lessons-desc"
  | "duration-asc"
  | "duration-desc";

export interface SubjectCatalogFilters {
  query: string;
  category: string;
  origin: SubjectOriginFilter;
  duration: SubjectDurationFilter;
  status: ProgressStatusFilter;
  sort: SubjectSortOption;
}

export interface SubjectCatalogProgressInfo {
  completed: number;
  total: number;
  percentage: number;
}

interface SubjectCategoryFacet {
  name: string;
  count: number;
  totalDurationSeconds: number;
}

interface SubjectTrackFacet {
  slug: string;
  name: string;
  count: number;
}

export interface SubjectCatalogFacets {
  categories: SubjectCategoryFacet[];
  tracks: SubjectTrackFacet[];
  standaloneCount: number;
  trackedCount: number;
  totalLessons: number;
  totalDurationSeconds: number;
}

export const SUBJECT_STATUS_OPTIONS: ReadonlyArray<{
  value: ProgressStatusFilter;
  label: string;
}> = [
  { value: "all", label: "Todos" },
  { value: "in_progress", label: "Em andamento" },
  { value: "not_started", label: "Não iniciados" },
  { value: "completed", label: "Concluídos" },
];

export const SUBJECT_STATUS_LABELS: Readonly<
  Record<Exclude<ProgressStatusFilter, "all">, string>
> = {
  in_progress: "Em andamento",
  not_started: "Não iniciados",
  completed: "Concluídos",
};

export const SUBJECT_DURATION_OPTIONS: ReadonlyArray<{
  value: SubjectDurationFilter;
  label: string;
}> = [
  { value: "all", label: "Qualquer duração" },
  { value: "short", label: "Curto (≤ 5h)" },
  { value: "medium", label: "Médio (5–15h)" },
  { value: "long", label: "Extenso (> 15h)" },
];

export const SUBJECT_DURATION_LABELS: Readonly<
  Record<Exclude<SubjectDurationFilter, "all">, string>
> = {
  short: "Curto (≤ 5h)",
  medium: "Médio (5–15h)",
  long: "Extenso (> 15h)",
};

export const parseSubjectCatalogSearchParams = (
  searchParams: { get: (key: string) => string | null },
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

const SHORT_DURATION_MAX_SECONDS = 5 * 3600;
const MEDIUM_DURATION_MAX_SECONDS = 15 * 3600;

export const DEFAULT_SUBJECT_CATALOG_FILTERS: SubjectCatalogFilters = {
  query: "",
  category: "all",
  origin: "all",
  duration: "all",
  status: "all",
  sort: "name-asc",
};

const VALID_SORT_OPTIONS = new Set<SubjectSortOption>([
  "name-asc",
  "lessons-desc",
  "duration-asc",
  "duration-desc",
]);

const VALID_STATUS_FILTERS = new Set<ProgressStatusFilter>([
  "all",
  "not_started",
  "in_progress",
  "completed",
]);

const VALID_DURATION_FILTERS = new Set<SubjectDurationFilter>([
  "all",
  "short",
  "medium",
  "long",
]);

export const isValidSubjectSort = (value: string): value is SubjectSortOption =>
  VALID_SORT_OPTIONS.has(value as SubjectSortOption);

export const isValidSubjectStatus = (
  value: string,
): value is ProgressStatusFilter =>
  VALID_STATUS_FILTERS.has(value as ProgressStatusFilter);

export const isValidSubjectDuration = (
  value: string,
): value is SubjectDurationFilter =>
  VALID_DURATION_FILTERS.has(value as SubjectDurationFilter);

export const normalizeSearchText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const getSubjectProgressStatus = (
  completed: number,
  total: number,
): Exclude<ProgressStatusFilter, "all"> => {
  if (total > 0 && completed >= total) {
    return "completed";
  }
  if (completed > 0) {
    return "in_progress";
  }
  return "not_started";
};

export const matchesDurationBucket = (
  durationSeconds: number,
  filter: SubjectDurationFilter,
): boolean => {
  switch (filter) {
    case "short":
      return durationSeconds > 0 && durationSeconds <= SHORT_DURATION_MAX_SECONDS;
    case "medium":
      return (
        durationSeconds > SHORT_DURATION_MAX_SECONDS &&
        durationSeconds <= MEDIUM_DURATION_MAX_SECONDS
      );
    case "long":
      return durationSeconds > MEDIUM_DURATION_MAX_SECONDS;
    case "all":
    default:
      return true;
  }
};

export const extractSubjectCatalogFacets = (
  subjects: readonly Subject[],
): SubjectCatalogFacets => {
  const categoryMap = new Map<
    string,
    { count: number; totalDurationSeconds: number }
  >();
  const trackMap = new Map<string, { name: string; count: number }>();

  let standaloneCount = 0;
  let trackedCount = 0;
  let totalLessons = 0;
  let totalDurationSeconds = 0;

  for (const subject of subjects) {
    totalLessons += subject.lessons;
    totalDurationSeconds += subject.lessonsDurationSeconds;

    if (subject.category) {
      const existingCategory = categoryMap.get(subject.category);
      if (existingCategory) {
        existingCategory.count += 1;
        existingCategory.totalDurationSeconds += subject.lessonsDurationSeconds;
      } else {
        categoryMap.set(subject.category, {
          count: 1,
          totalDurationSeconds: subject.lessonsDurationSeconds,
        });
      }
    }

    if (subject.tracks.length === 0) {
      standaloneCount += 1;
    } else {
      trackedCount += 1;
      const seenCourseSlugs = new Set<string>();
      for (const track of subject.tracks) {
        const slug = track.course.slug;
        if (seenCourseSlugs.has(slug)) {
          continue;
        }
        seenCourseSlugs.add(slug);
        const existing = trackMap.get(slug);
        const displayName = track.course.name;
        if (existing) {
          existing.count += 1;
        } else {
          trackMap.set(slug, { name: displayName, count: 1 });
        }
      }
    }
  }

  const categories: SubjectCategoryFacet[] = Array.from(
    categoryMap.entries(),
    ([name, data]) => ({
      name,
      count: data.count,
      totalDurationSeconds: data.totalDurationSeconds,
    }),
  ).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  const tracks: SubjectTrackFacet[] = Array.from(
    trackMap.entries(),
    ([slug, { name, count }]) => ({ slug, name, count }),
  ).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return {
    categories,
    tracks,
    standaloneCount,
    trackedCount,
    totalLessons,
    totalDurationSeconds,
  };
};

const matchesQuery = (subject: Subject, normalizedQuery: string): boolean => {
  if (!normalizedQuery) {
    return true;
  }

  const haystack = normalizeSearchText(
    [
      subject.name,
      subject.description ?? "",
      subject.category ?? "",
      ...subject.tracks.flatMap((track) => [
        track.course.name,
        track.course.alternativeName ?? "",
      ]),
    ].join(" "),
  );

  return haystack.includes(normalizedQuery);
};

export const filterAndSortSubjects = (
  subjects: readonly Subject[],
  filters: SubjectCatalogFilters,
  getProgress: (subject: Subject) => SubjectCatalogProgressInfo,
): Subject[] => {
  const normalizedQuery = normalizeSearchText(filters.query);

  const filtered = subjects.filter((subject) => {
    if (filters.category !== "all" && subject.category !== filters.category) {
      return false;
    }

    if (filters.origin === "standalone") {
      if (subject.tracks.length > 0) {
        return false;
      }
    } else if (filters.origin !== "all") {
      const belongsToTrack = subject.tracks.some(
        (track) => track.course.slug === filters.origin,
      );
      if (!belongsToTrack) {
        return false;
      }
    }

    if (!matchesDurationBucket(subject.lessonsDurationSeconds, filters.duration)) {
      return false;
    }

    if (filters.status !== "all") {
      const progress = getProgress(subject);
      const status = getSubjectProgressStatus(
        progress.completed,
        progress.total,
      );
      if (status !== filters.status) {
        return false;
      }
    }

    return matchesQuery(subject, normalizedQuery);
  });

  return filtered.sort((a, b) => {
    switch (filters.sort) {
      case "lessons-desc":
        return (
          b.lessons - a.lessons || a.name.localeCompare(b.name, "pt-BR")
        );
      case "duration-asc":
        return (
          a.lessonsDurationSeconds - b.lessonsDurationSeconds ||
          a.name.localeCompare(b.name, "pt-BR")
        );
      case "duration-desc":
        return (
          b.lessonsDurationSeconds - a.lessonsDurationSeconds ||
          a.name.localeCompare(b.name, "pt-BR")
        );
      case "name-asc":
      default:
        return a.name.localeCompare(b.name, "pt-BR");
    }
  });
};

export const getRelatedSubjects = (
  target: Subject,
  catalog: readonly Subject[],
  limit = 4,
): Subject[] => {
  if (limit <= 0) {
    return [];
  }

  const targetTrackSlugs = new Set(
    target.tracks.map((track) => track.course.slug),
  );
  const targetIsStandalone = target.tracks.length === 0;

  const scored: Array<{ subject: Subject; score: number }> = [];

  for (const candidate of catalog) {
    if (candidate.id === target.id) {
      continue;
    }

    let score = 0;

    if (target.category && candidate.category === target.category) {
      score += 3;
    }

    const sharesTrack = candidate.tracks.some((track) =>
      targetTrackSlugs.has(track.course.slug),
    );
    if (sharesTrack) {
      score += 2;
    }

    if (targetIsStandalone && candidate.tracks.length === 0) {
      score += 1;
    }

    if (score > 0) {
      scored.push({ subject: candidate, score });
    }
  }

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.subject.name.localeCompare(b.subject.name, "pt-BR"),
    )
    .slice(0, limit)
    .map((item) => item.subject);
};
