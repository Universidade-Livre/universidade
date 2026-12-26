"use client";

import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import {
  inferDomainForSubject,
  pickMotifForSlug,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { Subject } from "@/shared/types/course/subject.interface";
import { BookOpen, Compass, Layers } from "lucide-react";
import Link from "next/link";
import { memo, useMemo } from "react";

interface SubjectCatalogCardProps {
  subject: Subject;
  total: number;
  percentage: number;
  status: Exclude<ProgressStatusFilter, "all">;
  resumeLessonId?: string | null;
}

const RING_RADIUS = 6.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function ProgressRing({
  percentage,
  completed,
}: {
  percentage: number;
  completed: boolean;
}) {
  const offset =
    RING_CIRCUMFERENCE - (Math.min(Math.max(percentage, 0), 100) / 100) * RING_CIRCUMFERENCE;

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="shrink-0 -rotate-90"
    >
      <circle
        cx="8"
        cy="8"
        r={RING_RADIUS}
        fill="none"
        strokeWidth="2.2"
        className="stroke-secondary"
      />
      <circle
        cx="8"
        cy="8"
        r={RING_RADIUS}
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={offset}
        className={completed ? "stroke-ubl-green" : "stroke-ubl-blue-text"}
      />
    </svg>
  );
}

const CTA_LABEL: Record<Exclude<ProgressStatusFilter, "all">, string> = {
  not_started: "Iniciar",
  in_progress: "Continuar",
  completed: "Revisar",
};

export const SubjectCatalogCard = memo(
  ({
    subject,
    total,
    percentage,
    status,
    resumeLessonId,
  }: SubjectCatalogCardProps) => {
    const targetLessonId = resumeLessonId ?? subject.firstLessonId;
    const isStandalone = subject.tracks.length === 0;
    const primaryTrack = subject.tracks[0];

    const { motif, domain } = useMemo(
      () => ({
        motif: pickMotifForSlug(subject.slug),
        domain: inferDomainForSubject(
          subject.slug,
          subject.name,
          subject.category,
        ),
      }),
      [subject.slug, subject.name, subject.category],
    );

    const originLabel = isStandalone
      ? "Curso livre"
      : (primaryTrack?.course.alternativeName || primaryTrack?.course.name || "Disciplina");

    return (
      <article className="group flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-card p-3 transition-colors hover:border-border-strong">
        <div className="space-y-3">
          <Link
            href={routes.subject(subject.slug)}
            prefetch={false}
            aria-label={`Ver ementa de ${subject.name}`}
            className="relative block h-32 w-full overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SubjectIsometricArt
              motif={motif}
              domain={domain}
              className="h-full w-full"
            />
            <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-background px-2 py-0.5 text-[11px] font-medium tabular-nums text-foreground">
              <BookOpen className="h-3 w-3 text-muted-foreground" />
              <span>{`${total} ${total === 1 ? "aula" : "aulas"}`}</span>
            </span>
          </Link>

          <div className="space-y-2 px-0.5">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                {isStandalone ? (
                  <Compass className="h-3.5 w-3.5 shrink-0 text-ubl-green" />
                ) : (
                  <Layers className="h-3.5 w-3.5 shrink-0 text-ubl-blue-text" />
                )}
                <span className="truncate font-medium text-foreground/80">
                  {originLabel}
                </span>
              </span>

              {subject.lessonsDurationSeconds > 0 ? (
                <span className="shrink-0 tabular-nums">
                  {formatDuration(subject.lessonsDurationSeconds)}
                </span>
              ) : null}
            </div>

            <h3 className="line-clamp-2 min-h-10 text-[15px] font-semibold leading-snug text-foreground">
              <Link
                href={routes.subject(subject.slug)}
                prefetch={false}
                className="transition-colors hover:text-ubl-blue-text focus-visible:outline-none focus-visible:underline"
              >
                {subject.name}
              </Link>
            </h3>

            <div className="flex flex-wrap items-center gap-1.5">
              {subject.category && subject.category !== originLabel ? (
                <Badge variant="secondary" className="max-w-full truncate">
                  {subject.category}
                </Badge>
              ) : null}

              {isStandalone ? (
                <Badge variant="success">Acesso livre</Badge>
              ) : primaryTrack ? (
                <Badge variant="secondary">
                  {`Etapa ${primaryTrack.semester.number}`}
                </Badge>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-0.5 pt-2.5">
          {status === "not_started" ? (
            <span className="text-xs text-muted-foreground">Não iniciado</span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
              <ProgressRing
                percentage={percentage}
                completed={status === "completed"}
              />
              <span>
                {status === "completed"
                  ? "Concluído"
                  : `Progresso: ${percentage}%`}
              </span>
            </span>
          )}

          <Button
            variant="outline"
            size="xs"
            asChild
            className={cn(
              "h-7 px-3 text-xs font-medium",
              status === "completed" && "border-ubl-green/40 text-ubl-green",
            )}
          >
            <Link
              href={
                targetLessonId
                  ? routes.lesson(targetLessonId)
                  : routes.subject(subject.slug)
              }
              prefetch={false}
            >
              {CTA_LABEL[status]}
            </Link>
          </Button>
        </div>
      </article>
    );
  },
);

export default SubjectCatalogCard;
