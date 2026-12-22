import { SubjectWithProgress } from "@/features/progress/lib/course-progress";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { SubjectResourceBundle } from "@/shared/types/learning/learning-resources.interface";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { memo } from "react";

interface SubjectProgressTileProps {
  item: SubjectWithProgress;
  bundle: SubjectResourceBundle;
  codePrefix: string;
  semesterNumber: number;
}

export const SubjectProgressTile = memo(
  ({
    item,
    bundle,
    codePrefix,
    semesterNumber,
  }: SubjectProgressTileProps) => {
    const { subject, progress, status } = item;
    const subjectCode = `${codePrefix}-${semesterNumber}${String(subject.number).padStart(2, "0")}`;

    const borderClass =
      status === "completed"
        ? "border-emerald-500/35 bg-zinc-900/45 hover:border-emerald-400/55 hover:bg-zinc-900/80"
        : status === "in_progress"
          ? "border-zinc-700 bg-zinc-900/60 hover:border-zinc-500 hover:bg-zinc-900/90"
          : "border-zinc-800/85 bg-zinc-900/35 hover:border-zinc-700 hover:bg-zinc-900/75";

    return (
      <Link
        href={routes.subject(subject.slug)}
        prefetch={false}
        className={cn(
          "group flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 sm:p-5",
          borderClass,
        )}
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-400">
                {subjectCode}
              </span>
              {subject.tracks.length > 1 && (
                <span className="rounded border border-zinc-800 bg-zinc-950/70 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                  Integrada
                </span>
              )}
            </div>

            <span
              className={cn(
                "inline-flex items-center gap-1 font-mono text-xs",
                status === "completed"
                  ? "text-emerald-400"
                  : status === "in_progress"
                    ? "text-zinc-200"
                    : "text-zinc-500",
              )}
            >
              {status === "completed" && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span>{`${progress.percentage}%`}</span>
            </span>
          </div>

          <h3 className="text-base font-semibold leading-snug text-zinc-100 group-hover:text-white">
            {subject.name}
          </h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-zinc-400">
            {bundle.summaryDescription}
          </p>
        </div>

        <div className="space-y-3">
          <Progress value={progress.percentage} className="h-1 bg-zinc-800" />

          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="tabular-nums text-zinc-300">
                {`${progress.completed}/${progress.total} aulas`}
              </span>
              {subject.lessonsDurationSeconds > 0 && (
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <Clock className="h-3 w-3" />
                  <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
                </span>
              )}
              <span className="text-zinc-500">
                {`· ${bundle.documents.length} texto · ${bundle.labs.length} lab · ${bundle.questions.length} questões`}
              </span>
            </div>

            <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-200" />
          </div>
        </div>
      </Link>
    );
  },
);

export default SubjectProgressTile;
