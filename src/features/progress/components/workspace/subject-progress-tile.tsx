import { SubjectWithProgress } from "@/features/progress/lib/course-progress";
import { Badge } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { CheckCircle2, Circle, Clock, Play, PlayCircle } from "lucide-react";
import Link from "next/link";

interface SubjectProgressTileProps {
  courseSlug: string;
  semesterNumber: number;
  item: SubjectWithProgress;
}

const STATUS_META = {
  completed: {
    label: "Concluída",
    cardClass: "border-emerald-500/35 bg-emerald-950/20 hover:border-emerald-400/55",
    badgeClass: "border-emerald-500/35 bg-emerald-500/10 text-emerald-200",
    percentClass: "text-emerald-300",
    ctaLabel: "Revisar aulas",
    Icon: CheckCircle2,
    iconClass: "text-emerald-400",
  },
  in_progress: {
    label: "Em andamento",
    cardClass: "border-sky-500/35 bg-sky-950/20 hover:border-sky-400/55",
    badgeClass: "border-sky-500/35 bg-sky-500/10 text-sky-200",
    percentClass: "text-sky-300",
    ctaLabel: "Continuar aulas",
    Icon: PlayCircle,
    iconClass: "text-sky-400",
  },
  not_started: {
    label: "Não iniciada",
    cardClass: "border-zinc-800/90 bg-zinc-900/45 hover:border-zinc-700 hover:bg-zinc-900/80",
    badgeClass: "border-zinc-700 bg-zinc-900 text-zinc-300",
    percentClass: "text-zinc-400",
    ctaLabel: "Iniciar aulas",
    Icon: Circle,
    iconClass: "text-zinc-500",
  },
} as const;

export const SubjectProgressTile = ({
  courseSlug,
  semesterNumber,
  item,
}: SubjectProgressTileProps) => {
  const { subject, progress, status } = item;
  const meta = STATUS_META[status];
  const StatusIcon = meta.Icon;

  return (
    <Link
      href={routes.myCourseSubject(courseSlug, semesterNumber, subject.number)}
      className={cn(
        "group flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
        meta.cardClass,
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md border border-zinc-700/80 bg-zinc-950 px-1.5 font-mono text-xs font-medium text-zinc-300">
              {String(subject.number).padStart(2, "0")}
            </span>
            <h4 className="text-base font-medium leading-snug text-zinc-100 group-hover:text-white">
              {subject.name}
            </h4>
          </div>

          <Badge variant="outline" className={cn("shrink-0 gap-1 font-normal", meta.badgeClass)}>
            <StatusIcon className={cn("h-3.5 w-3.5", meta.iconClass)} />
            <span>{meta.label}</span>
          </Badge>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">
              {`${progress.completed} de ${progress.total} aulas concluídas`}
            </span>
            <span className={cn("font-mono font-medium", meta.percentClass)}>
              {`${progress.percentage}%`}
            </span>
          </div>
          <Progress value={progress.percentage} className="h-1.5 bg-zinc-800/80" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-3 text-xs">
        <span className="inline-flex items-center gap-1.5 text-zinc-400">
          {subject.lessonsDurationSeconds > 0 ? (
            <>
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
            </>
          ) : (
            <span>{`${progress.total} aulas`}</span>
          )}
        </span>

        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-200 transition-colors group-hover:text-white">
          <Play className="h-3 w-3" />
          <span>{meta.ctaLabel}</span>
        </span>
      </div>
    </Link>
  );
};

export default SubjectProgressTile;
