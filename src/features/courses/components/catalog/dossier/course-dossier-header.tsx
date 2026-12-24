"use client";

import CourseGraphDialog from "@/features/courses/components/course/node-graphs/course-graph-dialog";
import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { CourseSummary } from "@/features/courses/lib/catalog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { BookOpen, Clock, GitBranch, Play, PlayCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

interface CourseDossierHeaderProps {
  summary: CourseSummary;
  singleCourseMode: boolean;
}

export const CourseDossierHeader = memo(
  ({ summary, singleCourseMode }: CourseDossierHeaderProps) => {
    const { course } = summary;
    const theme = getCourseVisualTheme(course.slug);

    return (
      <div className="relative overflow-hidden border-b border-zinc-800/80">
        <Image
          src={theme.image}
          alt={`Capa do curso ${course.name}`}
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-linear-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/75" />

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={cn("font-normal", theme.accentPill)}
              >
                {`${summary.semestersCount} etapas`}
              </Badge>
              <Badge
                variant="outline"
                className="border-zinc-700 bg-zinc-900/80 font-normal text-zinc-200"
              >
                {`${summary.subjectsCount} disciplinas`}
              </Badge>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              {course.name}
            </h2>

            <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {theme.tagline}
            </p>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            <dl className="grid grid-cols-3 gap-4 rounded-xl border border-zinc-800/90 bg-zinc-950/80 px-4 py-3 backdrop-blur-xs">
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

            <div className="flex flex-wrap items-center gap-2.5">
              {singleCourseMode ? (
                <CourseGraphDialog course={course} />
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="h-10 border-zinc-700 bg-zinc-900/80 text-zinc-100 hover:bg-zinc-800"
                >
                  <Link
                    href={routes.curriculum(course.slug)}
                    prefetch={false}
                    className="flex items-center gap-2"
                  >
                    <GitBranch className="h-4 w-4" />
                    <span>Explorar grade</span>
                  </Link>
                </Button>
              )}
              <Button
                asChild
                className={cn("h-10 font-medium", theme.buttonPrimary)}
              >
                <Link
                  href={routes.myCourse(course.slug)}
                  prefetch={false}
                  className="flex items-center gap-2"
                >
                  <Play className="h-4 w-4" />
                  <span>Começar estudos</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);
