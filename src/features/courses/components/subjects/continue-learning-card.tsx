"use client";

import {
  inferDomainForSubject,
  pickMotifForSlug,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import type { Subject } from "@/shared/types/course/subject.interface";
import { ArrowRight, BookOpen, Compass, Layers, Sparkles } from "lucide-react";
import Link from "next/link";
import { memo, useMemo } from "react";

interface ContinueLearningCardProps {
  subject: Subject;
  completed: number;
  total: number;
  percentage: number;
  resumeLessonId?: string | null;
  suggestedNext?: Subject | null;
}

export const ContinueLearningCard = memo(
  ({
    subject,
    completed,
    total,
    percentage,
    resumeLessonId,
    suggestedNext,
  }: ContinueLearningCardProps) => {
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
      <article className="flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-card transition-colors hover:border-border-strong">
        <div className="flex flex-col gap-3.5 p-3.5 sm:flex-row sm:items-stretch">
          <Link
            href={routes.subject(subject.slug)}
            prefetch={false}
            aria-label={`Ver ementa de ${subject.name}`}
            className="relative block h-28 w-full shrink-0 overflow-hidden rounded-lg sm:h-auto sm:w-44 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                {isStandalone ? (
                  <Compass className="h-3.5 w-3.5 shrink-0 text-ubl-green" />
                ) : (
                  <Layers className="h-3.5 w-3.5 shrink-0 text-ubl-blue-text" />
                )}
                <span className="truncate">{originLabel}</span>
              </div>

              <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground">
                <Link
                  href={routes.subject(subject.slug)}
                  prefetch={false}
                  className="transition-colors hover:text-ubl-blue-text focus-visible:outline-none focus-visible:underline"
                >
                  {subject.name}
                </Link>
              </h3>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="text-muted-foreground">
                    {`Progresso: ${percentage}%`}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {`${completed}/${total}`}
                  </span>
                </div>
                <Progress value={percentage} className="h-1.5 bg-muted" />
              </div>

              <Button variant="outline" size="sm" asChild className="shrink-0">
                <Link
                  href={
                    targetLessonId
                      ? routes.lesson(targetLessonId)
                      : routes.subject(subject.slug)
                  }
                  prefetch={false}
                >
                  Continuar
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {suggestedNext ? (
          <div className="flex items-center gap-2 border-t border-border-subtle bg-muted px-3.5 py-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-ubl-blue-text" />
            <span className="truncate">
              Avance seus estudos com{" "}
              <Link
                href={routes.subject(suggestedNext.slug)}
                prefetch={false}
                className="inline-flex items-center gap-1 font-medium text-ubl-blue-text hover:underline"
              >
                <span>{suggestedNext.name}</span>
                <ArrowRight className="inline h-3 w-3" />
              </Link>
            </span>
          </div>
        ) : null}
      </article>
    );
  },
);

export default ContinueLearningCard;
