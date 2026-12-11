"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import {
  DisciplineCatalogItem,
  filterCatalogDisciplines,
} from "@/features/courses/lib/catalog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { BookOpen, Clock, GitBranch, Play, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

interface DisciplineExplorerProps {
  courses: Array<{ slug: string; name: string; semestersCount: number }>;
  disciplines: DisciplineCatalogItem[];
}

export const DisciplineExplorer = ({
  courses,
  disciplines,
}: DisciplineExplorerProps) => {
  const [query, setQuery] = useState("");
  const [selectedCourseSlug, setSelectedCourseSlug] = useState<string>("all");
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);

  const availableSemesters = useMemo(() => {
    const relevantCourses =
      selectedCourseSlug === "all"
        ? courses
        : courses.filter((course) => course.slug === selectedCourseSlug);
    const maxSemesters = Math.max(
      0,
      ...relevantCourses.map((course) => course.semestersCount),
    );
    return Array.from({ length: maxSemesters }, (_, index) => index + 1);
  }, [courses, selectedCourseSlug]);

  const filteredDisciplines = useMemo(
    () =>
      filterCatalogDisciplines(disciplines, {
        query,
        courseSlug: selectedCourseSlug,
        semesterNumber: selectedSemester,
      }),
    [disciplines, query, selectedCourseSlug, selectedSemester],
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCourseSlug !== "all" ||
    selectedSemester !== null;

  const resetFilters = () => {
    setQuery("");
    setSelectedCourseSlug("all");
    setSelectedSemester(null);
  };

  return (
    <section
      id="explorar-disciplinas"
      className="rounded-xl border border-zinc-800/90 bg-zinc-950/90 p-5 shadow-xl shadow-black/25 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-zinc-800/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            Panorama geral das disciplinas
          </h2>
          <p className="max-w-2xl text-sm text-zinc-400">
            Pesquise qualquer matéria ou livro recomendado entre os currículos e vá direto para as aulas.
          </p>
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            type="search"
            aria-label="Buscar disciplina ou bibliografia"
            placeholder="Buscar disciplina, área ou livro..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 border-zinc-800 bg-zinc-900/80 pl-9 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500"
          />
          {query && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-zinc-400 hover:text-zinc-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCourseSlug("all");
              setSelectedSemester(null);
            }}
            className={cn(
              "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              selectedCourseSlug === "all"
                ? "border-zinc-200 bg-zinc-100 text-zinc-950"
                : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700",
            )}
          >
            Todos os cursos
          </button>
          {courses.map((course) => {
            const theme = getCourseVisualTheme(course.slug);
            const isSelected = selectedCourseSlug === course.slug;
            return (
              <button
                key={course.slug}
                type="button"
                onClick={() => {
                  setSelectedCourseSlug(course.slug);
                  if (selectedSemester && selectedSemester > course.semestersCount) {
                    setSelectedSemester(null);
                  }
                }}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  isSelected
                    ? theme.activeTab
                    : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700",
                )}
              >
                {course.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSemester(null)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors",
              selectedSemester === null
                ? "border-zinc-600 bg-zinc-800 text-zinc-100"
                : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200",
            )}
          >
            Todas as etapas
          </button>
          {availableSemesters.map((semesterNumber) => (
            <button
              key={semesterNumber}
              type="button"
              onClick={() => setSelectedSemester(semesterNumber)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors",
                selectedSemester === semesterNumber
                  ? "border-zinc-600 bg-zinc-800 text-zinc-100"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200",
              )}
            >
              {`E${semesterNumber}`}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
        <span>
          {`Exibindo ${filteredDisciplines.length} de ${disciplines.length} disciplinas`}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="cursor-pointer font-medium text-zinc-300 underline-offset-2 hover:text-white hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {filteredDisciplines.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-200">
            Nenhuma disciplina encontrada para essa combinação de filtros.
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Tente buscar outro termo ou redefinir o filtro de curso e etapa.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={resetFilters}
            className="mt-4 cursor-pointer"
          >
            Redefinir filtros
          </Button>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredDisciplines.map((item) => {
            const theme = getCourseVisualTheme(item.courseSlug);
            return (
              <li
                key={item.subject.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-zinc-800/80 bg-zinc-900/45 p-4 transition-colors hover:border-zinc-700"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={cn("font-normal", theme.accentPill)}>
                      {item.courseName}
                    </Badge>
                    <span className="text-xs text-zinc-400">
                      {`Etapa ${item.semesterNumber}`}
                    </span>
                  </div>

                  <h3 className="text-base font-medium leading-snug text-zinc-100">
                    {item.subject.name}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Play className="h-3.5 w-3.5" />
                      {`${item.subject.lessons} aulas`}
                    </span>
                    {item.subject.lessonsDurationSeconds > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDuration(item.subject.lessonsDurationSeconds)}
                      </span>
                    )}
                    {item.subject.books.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" />
                        {`${item.subject.books.length} ${item.subject.books.length === 1 ? "livro" : "livros"}`}
                      </span>
                    )}
                    {item.subject.prerequisites.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <GitBranch className="h-3.5 w-3.5" />
                        {`${item.subject.prerequisites.length} pré-req.`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button asChild size="sm" variant="secondary" className="h-8 flex-1">
                    <Link
                      href={routes.myCourseSubject(
                        item.courseSlug,
                        item.semesterNumber,
                        item.subject.number,
                      )}
                      className="flex items-center gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Assistir aulas</span>
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="h-8 border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    <Link href={routes.curriculum(item.courseSlug)}>
                      Grade
                    </Link>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default DisciplineExplorer;
