import { StatusDot } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { routes } from "@/shared/lib/routes";
import type { Subject } from "@/shared/types/course/subject.interface";
import type { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";
import { Play } from "lucide-react";
import Link from "next/link";
import { memo } from "react";

interface HomeProgressItemProps {
  subject: Subject;
  resumeLessonId?: string | null;
  subjectProgress: UserSubjectLessonProgress;
}

const formatSubjectTrackLabel = (subject: Subject): string => {
  if (subject.tracks.length === 0) {
    return subject.category ?? "Curso livre";
  }

  if (subject.tracks.length === 1) {
    const track = subject.tracks[0]!;
    return `${track.course.alternativeName || track.course.name} · Etapa ${track.semester.number}`;
  }

  return subject.tracks
    .map((track) => track.course.alternativeName || track.course.name)
    .join(" · ");
};

export const HomeProgressItem = memo(
  ({ subject, resumeLessonId, subjectProgress }: HomeProgressItemProps) => {
    const targetLessonId = resumeLessonId ?? subject.firstLessonId;
    const isCompleted =
      subjectProgress.total > 0 &&
      subjectProgress.completed >= subjectProgress.total;

    return (
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-sidebar p-5 transition-colors hover:border-border-strong hover:bg-card">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs text-muted-foreground">
              {formatSubjectTrackLabel(subject)}
            </span>
            <StatusDot tone={isCompleted ? "success" : "info"}>
              <span className="sr-only">
                {isCompleted ? "Concluída" : "Em andamento"}
              </span>
            </StatusDot>
          </div>

          <h3 className="text-base font-semibold leading-snug text-foreground">
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="line-clamp-2 cursor-default text-left">
                  {subject.name}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>{subject.name}</p>
              </TooltipContent>
            </Tooltip>
          </h3>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="text-muted-foreground">
                {`${subjectProgress.completed}/${subjectProgress.total} aulas`}
              </span>
              <span className="font-medium text-foreground">
                {`${subjectProgress.percentage}%`}
              </span>
            </div>
            <Progress
              value={subjectProgress.percentage}
              className="h-1.5 bg-secondary"
            />
          </div>

          <Button asChild variant="secondary" size="sm" className="w-full">
            <Link
              href={
                targetLessonId
                  ? routes.lesson(targetLessonId)
                  : routes.subject(subject.slug)
              }
              prefetch={false}
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isCompleted ? "Revisar" : "Retomar"}</span>
            </Link>
          </Button>
        </div>
      </article>
    );
  },
);

export default HomeProgressItem;
