import {
  inferDomainForSubject,
  pickMotifForSlug,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { StatusDot } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { Subject } from "@/shared/types/course/subject.interface";
import { Clock, Play } from "lucide-react";
import Link from "next/link";
import { memo, useMemo } from "react";

interface SubjectProgressTileProps {
  subject: Subject;
  completed: number;
  total: number;
  percentage: number;
  status: Exclude<ProgressStatusFilter, "all">;
  resumeLessonId?: string | null;
}

const STATUS_STYLE = {
  completed: {
    cardClass:
      "border-ubl-green/35 bg-card hover:border-ubl-green/55",
    dotTone: "success" as const,
    ctaLabel: "Revisar",
    statusLabel: "Concluída",
  },
  in_progress: {
    cardClass:
      "border-ubl-blue/35 bg-card hover:border-ubl-blue-text/55",
    dotTone: "info" as const,
    ctaLabel: "Continuar",
    statusLabel: "Em andamento",
  },
  not_started: {
    cardClass:
      "border-border-subtle bg-card hover:border-border-strong",
    dotTone: "neutral" as const,
    ctaLabel: "Iniciar",
    statusLabel: null,
  },
} as const;

export const SubjectProgressTile = memo(
  ({
    subject,
    completed,
    total,
    percentage,
    status,
    resumeLessonId,
  }: SubjectProgressTileProps) => {
    const style = STATUS_STYLE[status];
    const targetLessonId = resumeLessonId ?? subject.firstLessonId;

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

    return (
      <Link
        href={
          targetLessonId
            ? routes.lesson(targetLessonId)
            : routes.subject(subject.slug)
        }
        prefetch={false}
        className={cn(
          "group flex flex-col overflow-hidden rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          style.cardClass,
        )}
      >
        <div className="relative h-28 w-full shrink-0">
          <SubjectIsometricArt
            motif={motif}
            domain={domain}
            className="h-full w-full"
          />
          <span className="absolute top-2.5 left-2.5 inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-background px-1.5 text-xs font-semibold tabular-nums text-foreground">
            {String(subject.number).padStart(2, "0")}
          </span>
          {style.statusLabel ? (
            <div className="absolute top-2.5 right-2.5 rounded-md bg-background px-2 py-0.5">
              <StatusDot tone={style.dotTone}>{style.statusLabel}</StatusDot>
            </div>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
          <div className="flex items-start justify-between gap-2.5">
            <h3 className="text-sm font-medium leading-snug text-foreground sm:text-[15px]">
              {subject.name}
            </h3>

            <span className="shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted-foreground">
              {`${percentage}%`}
            </span>
          </div>

          <div className="space-y-2.5">
            <Progress value={percentage} className="h-1 bg-muted" />

            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                <span>{`${completed}/${total} aulas`}</span>
                {subject.lessonsDurationSeconds > 0 ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
                  </span>
                ) : null}
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground/85 transition-colors group-hover:text-foreground">
                <Play className="h-3 w-3" />
                <span>{style.ctaLabel}</span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  },
);

export default SubjectProgressTile;
