import {
  inferDomainForSubject,
  pickMotifForSlug,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import type { ProgressStatusFilter } from "@/features/progress/lib/course-progress";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { Subject } from "@/shared/types/course/subject.interface";
import { CheckCircle2, Clock, Play, PlayCircle } from "lucide-react";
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
      "border-emerald-500/35 bg-emerald-950/20 hover:border-emerald-400/55 hover:bg-emerald-950/30",
    percentClass: "text-emerald-300",
    ctaLabel: "Revisar",
    Icon: CheckCircle2,
    iconClass: "text-emerald-400",
  },
  in_progress: {
    cardClass:
      "border-sky-500/35 bg-sky-950/20 hover:border-sky-400/55 hover:bg-sky-950/30",
    percentClass: "text-sky-300",
    ctaLabel: "Continuar",
    Icon: PlayCircle,
    iconClass: "text-sky-400",
  },
  not_started: {
    cardClass:
      "border-zinc-800/85 bg-zinc-900/45 hover:border-zinc-700 hover:bg-zinc-900/85",
    percentClass: "text-zinc-500",
    ctaLabel: "Iniciar",
    Icon: null,
    iconClass: "",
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
    const StatusIcon = style.Icon;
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
          "group flex flex-col overflow-hidden rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
          style.cardClass,
        )}
      >
        <SubjectIsometricArt
          motif={motif}
          domain={domain}
          className="h-28 w-full shrink-0 border-b border-zinc-800/80"
        />

        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border border-zinc-700/80 bg-zinc-950 px-1.5 font-mono text-xs font-medium text-zinc-300">
                {String(subject.number).padStart(2, "0")}
              </span>
              <h3 className="text-sm font-medium leading-snug text-zinc-100 group-hover:text-white sm:text-[15px]">
                {subject.name}
              </h3>
            </div>

            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 pt-0.5 font-mono text-xs font-medium",
                style.percentClass,
              )}
            >
              {StatusIcon ? (
                <StatusIcon className={cn("h-3.5 w-3.5", style.iconClass)} />
              ) : null}
              <span>{`${percentage}%`}</span>
            </span>
          </div>

          <div className="space-y-2.5">
            <Progress value={percentage} className="h-1 bg-zinc-800/80" />

            <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{`${completed}/${total} aulas`}</span>
                {subject.lessonsDurationSeconds > 0 ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-zinc-500" />
                    <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
                  </span>
                ) : null}
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 font-medium text-zinc-300 transition-colors group-hover:text-white">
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
