"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { CourseSummary } from "@/features/courses/lib/catalog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { BookOpen, Clock, GitBranch, Layers, Play, PlayCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface CourseDossierCardProps {
  summary: CourseSummary;
}

export const CourseDossierCard = ({ summary }: CourseDossierCardProps) => {
  const { course } = summary;
  const theme = getCourseVisualTheme(course.slug);
  const [selectedSemesterNumber, setSelectedSemesterNumber] = useState<number>(
    course.semesters[0]?.number ?? 1,
  );

  const activeSemester =
    course.semesters.find((s) => s.number === selectedSemesterNumber) ??
    course.semesters[0];

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-zinc-800/90 bg-zinc-950/90 shadow-xl shadow-black/30">
      <div className="relative h-48 w-full overflow-hidden sm:h-52">
        <Image
          src={theme.image}
          alt={`Capa do curso ${course.name}`}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/65 to-black/25" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={cn("font-normal", theme.accentPill)}>
              {`${summary.semestersCount} etapas`}
            </Badge>
            <Badge variant="outline" className="border-zinc-700 bg-zinc-900/80 font-normal text-zinc-200">
              {`${summary.subjectsCount} disciplinas`}
            </Badge>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {course.name}
          </h2>
        </div>
      </div>

      <div className={cn("h-0.5 w-full", theme.accentBar)} />

      <div className="flex flex-1 flex-col gap-5 p-6">
        <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
          {theme.tagline}
        </p>

        <dl className="grid grid-cols-3 gap-3 rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-3.5 text-left">
          <div>
            <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
              <PlayCircle className="h-3.5 w-3.5" />
              <span>Aulas</span>
            </dt>
            <dd className="mt-1 font-mono text-base font-medium text-zinc-100">
              {summary.lessonsCount}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Carga horária</span>
            </dt>
            <dd className="mt-1 font-mono text-base font-medium text-zinc-100">
              {summary.totalDurationSeconds > 0
                ? formatDuration(summary.totalDurationSeconds)
                : "Em breve"}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Bibliografias</span>
            </dt>
            <dd className="mt-1 font-mono text-base font-medium text-zinc-100">
              {summary.booksCount}
            </dd>
          </div>
        </dl>

        {course.semesters.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Layers className="h-3.5 w-3.5" />
                <span>Prévia por etapa</span>
              </span>
              {activeSemester && (
                <Link
                  href={routes.myCourseSemester(course.slug, activeSemester.number)}
                  className={cn("text-xs font-medium hover:underline", theme.accentText)}
                >
                  {`Abrir etapa ${activeSemester.number}`}
                </Link>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={`Etapas de ${course.name}`}>
              {course.semesters.map((semester) => {
                const isSelected = semester.number === activeSemester?.number;
                return (
                  <button
                    key={semester.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedSemesterNumber(semester.number)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
                      isSelected
                        ? theme.activeTab
                        : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                    )}
                  >
                    {`Etapa ${semester.number}`}
                  </button>
                );
              })}
            </div>

            {activeSemester && (
              <ScrollArea className="h-44 rounded-lg border border-zinc-800/80 bg-zinc-900/35">
                <ul className="divide-y divide-zinc-800/70">
                  {activeSemester.subjects.map((subject) => (
                    <li key={subject.id}>
                      <Link
                        href={routes.myCourseSubject(
                          course.slug,
                          activeSemester.number,
                          subject.number,
                        )}
                        className="group flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm transition-colors hover:bg-zinc-800/55"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-zinc-200 group-hover:text-white">
                            {`${subject.number}. ${subject.name}`}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-400">
                            {`${subject.lessons} aulas`}
                            {subject.lessonsDurationSeconds > 0
                              ? ` • ${formatDuration(subject.lessonsDurationSeconds)}`
                              : ""}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-700/80 bg-zinc-900 px-2 py-1 text-xs text-zinc-300 transition-colors group-hover:border-zinc-500 group-hover:text-white">
                          <Play className="h-3 w-3" />
                          <span>Assistir</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            )}
          </div>
        )}

        <div className="mt-auto grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
          <Button asChild variant="outline" className="h-10 border-zinc-700 bg-zinc-900/70 text-zinc-100 hover:bg-zinc-800">
            <Link href={routes.curriculum(course.slug)} className="flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              <span>Explorar grade</span>
            </Link>
          </Button>
          <Button asChild className={cn("h-10 font-medium", theme.buttonPrimary)}>
            <Link href={routes.myCourse(course.slug)} className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              <span>Começar estudos</span>
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
};

export default CourseDossierCard;
