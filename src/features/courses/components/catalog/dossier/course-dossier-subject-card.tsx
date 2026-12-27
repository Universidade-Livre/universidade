"use client";

import { getSubjectActionHref } from "@/features/courses/lib/subject-catalog";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import type { Subject } from "@/shared/types/course/subject.interface";
import { BookOpen, Clock, Play, PlayCircle } from "lucide-react";
import Link from "next/link";
import { memo } from "react";

const formatPrerequisites = (
  prerequisites: ReadonlyArray<{ id: string; name: string }>,
): string => {
  const preview = prerequisites.slice(0, 2).map((item) => item.name);
  const remaining = prerequisites.length - preview.length;
  return remaining > 0
    ? `${preview.join(", ")} +${remaining}`
    : preview.join(", ");
};

interface CourseDossierSubjectCardProps {
  subject: Subject;
  courseSlug: string;
  singleCourseMode: boolean;
}

export const CourseDossierSubjectCard = memo(function CourseDossierSubjectCard({
  subject,
  courseSlug,
  singleCourseMode,
}: CourseDossierSubjectCardProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-sidebar p-4 transition-colors hover:border-border-strong hover:bg-muted">
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md border border-border bg-card px-1.5 text-xs font-medium tabular-nums text-muted-foreground">
            {String(subject.number).padStart(2, "0")}
          </span>
          <h4 className="text-base font-medium leading-snug text-foreground">
            <Link
              href={routes.subject(subject.slug)}
              prefetch={false}
              className="transition-colors hover:text-ubl-blue-text focus-visible:outline-none focus-visible:underline"
            >
              {subject.name}
            </Link>
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs tabular-nums text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <PlayCircle className="h-3.5 w-3.5" />
            <span>{`${subject.lessons} aulas`}</span>
          </span>
          {subject.lessonsDurationSeconds > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
            </span>
          )}
          {subject.books.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>
                {`${subject.books.length} ${
                  subject.books.length === 1 ? "livro" : "livros"
                }`}
              </span>
            </span>
          )}
        </div>

        {subject.prerequisites.length > 0 && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="text-foreground/75">Pré-requisitos: </span>
            <span>{formatPrerequisites(subject.prerequisites)}</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
        <Link
          href={getSubjectActionHref(subject)}
          prefetch={false}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-secondary"
        >
          <Play className="h-3 w-3" />
          <span>Assistir aulas</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href={routes.subject(subject.slug)}
            prefetch={false}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Ver detalhes
          </Link>

          {!singleCourseMode && (
            <Link
              href={routes.curriculum(courseSlug)}
              prefetch={false}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Ver na grade
            </Link>
          )}
        </div>
      </div>
    </div>
  );
});
