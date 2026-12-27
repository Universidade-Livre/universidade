import {
  DEFAULT_SUBJECT_CATALOG_FILTERS,
  extractSubjectCatalogFacets,
  filterAndSortSubjects,
  getRelatedSubjects,
  getSubjectProgressStatus,
  isValidSubjectDuration,
  isValidSubjectSort,
  isValidSubjectStatus,
  matchesDurationBucket,
  normalizeSearchText,
  parseSubjectCatalogSearchParams,
} from "@/features/courses/lib/subject-catalog";
import type { Subject } from "@/shared/types/course/subject.interface";
import { describe, expect, it } from "vitest";

const makeSubject = (
  overrides: Partial<Subject> & { id: string; slug: string; name: string },
): Subject => ({
  description: null,
  category: null,
  number: 0,
  lessons: 10,
  lessonsDurationSeconds: 3600,
  firstLessonId: `first-${overrides.id}`,
  books: [],
  prerequisites: [],
  tracks: [],
  ...overrides,
});

const SAMPLE_SUBJECTS: Subject[] = [
  makeSubject({
    id: "sub-alg",
    slug: "algoritmos-em-grafos",
    name: "Algoritmos em Grafos",
    category: "Computação",
    lessons: 20,
    lessonsDurationSeconds: 18000,
    tracks: [
      {
        number: 1,
        semester: { id: "sem-cc-3", number: 3 },
        course: {
          slug: "ciencia-da-computacao",
          name: "Ciência da Computação",
          alternativeName: "Computação",
        },
      },
    ],
  }),
  makeSubject({
    id: "sub-calc",
    slug: "calculo-i",
    name: "Cálculo I",
    category: "Matemática",
    lessons: 30,
    lessonsDurationSeconds: 60000,
    tracks: [
      {
        number: 1,
        semester: { id: "sem-mat-1", number: 1 },
        course: {
          slug: "matematica",
          name: "Matemática",
          alternativeName: null,
        },
      },
    ],
  }),
  makeSubject({
    id: "sub-docker",
    slug: "docker-e-containers",
    name: "Docker e Containers",
    description: "Fundamentos de imagens e orquestração em produção.",
    category: "Especialização · DevOps",
    lessons: 4,
    lessonsDurationSeconds: 6000,
    tracks: [],
  }),
  makeSubject({
    id: "sub-git",
    slug: "git-github-fluxos",
    name: "Git e GitHub",
    description: "Versionamento distribuído e pull requests.",
    category: "Extras",
    lessons: 3,
    lessonsDurationSeconds: 4200,
    tracks: [],
  }),
  makeSubject({
    id: "sub-so",
    slug: "sistemas-operacionais",
    name: "Sistemas Operacionais",
    category: "Computação",
    lessons: 15,
    lessonsDurationSeconds: 30000,
    tracks: [
      {
        number: 2,
        semester: { id: "sem-cc-5", number: 5 },
        course: {
          slug: "ciencia-da-computacao",
          name: "Ciência da Computação",
          alternativeName: "Computação",
        },
      },
    ],
  }),
];

const NO_PROGRESS = (subject: Subject) => ({
  completed: 0,
  total: subject.lessons,
  percentage: 0,
});

describe("subject-catalog helpers", () => {
  it("normalizes accents, case, and outer whitespace for search", () => {
    expect(normalizeSearchText("  Cálculo & Programação  ")).toBe(
      "calculo & programacao",
    );
  });

  it("extracts category and track facets along with standalone and aggregate counts", () => {
    const facets = extractSubjectCatalogFacets(SAMPLE_SUBJECTS);

    expect(facets.standaloneCount).toBe(2);
    expect(facets.trackedCount).toBe(3);
    expect(facets.totalLessons).toBe(72);
    expect(facets.totalDurationSeconds).toBe(118200);
    expect(facets.categories).toEqual([
      { name: "Computação", count: 2, totalDurationSeconds: 48000 },
      { name: "Especialização · DevOps", count: 1, totalDurationSeconds: 6000 },
      { name: "Extras", count: 1, totalDurationSeconds: 4200 },
      { name: "Matemática", count: 1, totalDurationSeconds: 60000 },
    ]);
    expect(facets.tracks).toEqual([
      { slug: "ciencia-da-computacao", name: "Ciência da Computação", count: 2 },
      { slug: "matematica", name: "Matemática", count: 1 },
    ]);
  });

  it("filters by accent-insensitive search across name, description, category, and track", () => {
    const byName = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, query: "calculo" },
      NO_PROGRESS,
    );
    expect(byName.map((item) => item.id)).toEqual(["sub-calc"]);

    const byDescription = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, query: "orquestracao" },
      NO_PROGRESS,
    );
    expect(byDescription.map((item) => item.id)).toEqual(["sub-docker"]);

    const byCategory = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, query: "devops" },
      NO_PROGRESS,
    );
    expect(byCategory.map((item) => item.id)).toEqual(["sub-docker"]);
  });

  it("filters by standalone origin, track slug, duration bucket, and progress status", () => {
    const standalone = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, origin: "standalone" },
      NO_PROGRESS,
    );
    expect(standalone.map((item) => item.id)).toEqual(["sub-docker", "sub-git"]);

    const trackOnly = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, origin: "ciencia-da-computacao" },
      NO_PROGRESS,
    );
    expect(trackOnly.map((item) => item.id)).toEqual(["sub-alg", "sub-so"]);

    const shortCourses = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, duration: "short" },
      NO_PROGRESS,
    );
    expect(shortCourses.map((item) => item.id)).toEqual([
      "sub-alg",
      "sub-docker",
      "sub-git",
    ]);

    const mediumCourses = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, duration: "medium" },
      NO_PROGRESS,
    );
    expect(mediumCourses.map((item) => item.id)).toEqual(["sub-so"]);

    const longCourses = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, duration: "long" },
      NO_PROGRESS,
    );
    expect(longCourses.map((item) => item.id)).toEqual(["sub-calc"]);

    const progressMap: Record<string, number> = {
      "sub-alg": 20,
      "sub-docker": 2,
    };
    const inProgress = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, status: "in_progress" },
      (subject) => ({
        completed: progressMap[subject.id] ?? 0,
        total: subject.lessons,
        percentage: 0,
      }),
    );
    expect(inProgress.map((item) => item.id)).toEqual(["sub-docker"]);

    const completed = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, status: "completed" },
      (subject) => ({
        completed: progressMap[subject.id] ?? 0,
        total: subject.lessons,
        percentage: 100,
      }),
    );
    expect(completed.map((item) => item.id)).toEqual(["sub-alg"]);
  });

  it("sorts by name, lessons count, and duration", () => {
    const byLessons = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, sort: "lessons-desc" },
      NO_PROGRESS,
    );
    expect(byLessons.map((item) => item.id)).toEqual([
      "sub-calc",
      "sub-alg",
      "sub-so",
      "sub-docker",
      "sub-git",
    ]);

    const byDurationAsc = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, sort: "duration-asc" },
      NO_PROGRESS,
    );
    expect(byDurationAsc.map((item) => item.id)).toEqual([
      "sub-git",
      "sub-docker",
      "sub-alg",
      "sub-so",
      "sub-calc",
    ]);

    const byDurationDesc = filterAndSortSubjects(
      SAMPLE_SUBJECTS,
      { ...DEFAULT_SUBJECT_CATALOG_FILTERS, sort: "duration-desc" },
      NO_PROGRESS,
    );
    expect(byDurationDesc.map((item) => item.id)).toEqual([
      "sub-calc",
      "sub-so",
      "sub-alg",
      "sub-docker",
      "sub-git",
    ]);
  });

  it("recommends related subjects by category, shared track, or standalone affinity", () => {
    const relatedToAlg = getRelatedSubjects(SAMPLE_SUBJECTS[0]!, SAMPLE_SUBJECTS, 4);
    expect(relatedToAlg.map((item) => item.id)).toEqual(["sub-so"]);

    const relatedToDocker = getRelatedSubjects(SAMPLE_SUBJECTS[2]!, SAMPLE_SUBJECTS, 4);
    expect(relatedToDocker.map((item) => item.id)).toEqual(["sub-git"]);
  });

  it("classifies progress statuses, duration buckets, and validates filter enums", () => {
    expect(getSubjectProgressStatus(0, 10)).toBe("not_started");
    expect(getSubjectProgressStatus(4, 10)).toBe("in_progress");
    expect(getSubjectProgressStatus(10, 10)).toBe("completed");
    expect(getSubjectProgressStatus(0, 0)).toBe("not_started");

    expect(matchesDurationBucket(3600, "short")).toBe(true);
    expect(matchesDurationBucket(36000, "medium")).toBe(true);
    expect(matchesDurationBucket(72000, "long")).toBe(true);

    expect(isValidSubjectSort("name-asc")).toBe(true);
    expect(isValidSubjectSort("unknown")).toBe(false);
    expect(isValidSubjectStatus("in_progress")).toBe(true);
    expect(isValidSubjectStatus("unknown")).toBe(false);
    expect(isValidSubjectDuration("short")).toBe(true);
    expect(isValidSubjectDuration("unknown")).toBe(false);
  });

  it("parses URL search params into validated SubjectCatalogFilters with safe fallbacks", () => {
    const validCategories = new Set(["Computação", "Matemática"]);
    const validTracks = new Set(["ciencia-da-computacao"]);

    const parsed = parseSubjectCatalogSearchParams(
      new URLSearchParams(
        "q=grafos&categoria=Computação&trilha=ciencia-da-computacao&duracao=short&status=in_progress&ordem=lessons-desc",
      ),
      validCategories,
      validTracks,
    );

    expect(parsed).toEqual({
      query: "grafos",
      category: "Computação",
      origin: "ciencia-da-computacao",
      duration: "short",
      status: "in_progress",
      sort: "lessons-desc",
    });

    const fallback = parseSubjectCatalogSearchParams(
      new URLSearchParams(
        "categoria=Invalida&trilha=desconhecida&duracao=bad&status=bad&ordem=bad",
      ),
      validCategories,
      validTracks,
    );

    expect(fallback).toEqual(DEFAULT_SUBJECT_CATALOG_FILTERS);
  });
});
