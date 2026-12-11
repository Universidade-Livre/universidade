import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  ListVideo,
} from "lucide-react";
import Link from "next/link";

interface SubjectProgressCardProps {
  subject: Subject;
  subjectProgress: UserSubjectLessonProgress;
}

export const SubjectProgressCard = ({
  subject,
  subjectProgress,
}: SubjectProgressCardProps) => {
  const isCompleted =
    subjectProgress.total > 0 && subjectProgress.percentage === 100;
  const isInProgress = !isCompleted && subjectProgress.percentage > 0;
  const paddedNumber = String(subject.number).padStart(2, "0");

  return (
    <Link
      href={routes.myCourseSubject(
        subject.info.course.slug,
        subject.info.semester.number,
        subject.number,
      )}
      className="group block rounded-xl border border-zinc-800 bg-card p-4 transition-colors duration-150 hover:border-blue-400/50 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold tabular-nums",
              isCompleted
                ? "border-ubl-green/50 bg-ubl-green/15 text-emerald-300"
                : isInProgress
                  ? "border-blue-400/50 bg-blue-500/15 text-blue-300"
                  : "border-zinc-700/80 bg-zinc-900 text-zinc-300",
            )}
          >
            {paddedNumber}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold leading-snug text-zinc-100 group-hover:text-white">
                {subject.name}
              </h3>
              {isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-ubl-green/40 bg-ubl-green/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Concluída</span>
                </span>
              ) : isInProgress ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-blue-400/40 bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                  <span>Em andamento</span>
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <ListVideo className="h-3.5 w-3.5 text-zinc-500" />
                <span>{`${subjectProgress.completed}/${subjectProgress.total} aulas`}</span>
              </span>

              {subject.lessonsDurationSeconds > 0 ? (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock3 className="h-3.5 w-3.5 text-zinc-500" />
                  <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
                </span>
              ) : null}

              {subject.books.length > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                  <span>
                    {`${subject.books.length} ${
                      subject.books.length === 1 ? "livro" : "livros"
                    }`}
                  </span>
                </span>
              ) : null}

              {subject.prerequisites.length > 0 ? (
                <span className="text-zinc-400">
                  {`Pré-req: ${subject.prerequisites
                    .slice(0, 2)
                    .map((p) => p.name)
                    .join(", ")}${
                    subject.prerequisites.length > 2
                      ? ` +${subject.prerequisites.length - 2}`
                      : ""
                  }`}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-3 pt-0.5">
              <Progress
                value={subjectProgress.percentage}
                className="h-1.5 max-w-md flex-1 bg-zinc-800"
              />
              <span className="text-xs font-medium tabular-nums text-zinc-300">
                {`${subjectProgress.percentage}%`}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end sm:pl-4">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              isCompleted
                ? "border-ubl-green/40 bg-ubl-green/15 text-emerald-300 group-hover:bg-ubl-green/25"
                : isInProgress
                  ? "border-blue-400/50 bg-blue-500/15 text-blue-200 group-hover:bg-blue-500/25"
                  : "border-zinc-700 bg-zinc-900 text-zinc-200 group-hover:border-zinc-600 group-hover:text-white",
            )}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : isInProgress ? null : (
              <Circle className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span>
              {isCompleted
                ? "Revisar"
                : isInProgress
                  ? "Continuar"
                  : "Assistir aulas"}
            </span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default SubjectProgressCard;
