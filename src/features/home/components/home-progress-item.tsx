import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { routes } from "@/shared/lib/routes";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";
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
    return `${track.course.alternativeName || track.course.name} - Etapa ${track.semester.number}`;
  }

  return subject.tracks
    .map((track) => track.course.alternativeName || track.course.name)
    .join(" · ");
};

export const HomeProgressItem = memo(({
  subject,
  resumeLessonId,
  subjectProgress,
}: HomeProgressItemProps) => {
  const targetLessonId = resumeLessonId ?? subject.firstLessonId;

  return (
    <Card
      key={subject.id}
      variant="muted"
      className="text-left hover:bg-secondary p-6 flex flex-col gap-3 min-h-56"
    >
      <CardHeader className="p-0 space-y-1">
        <CardDescription className="font-semibold text-muted-foreground leading-tight line-clamp-2 sm:min-h-10 lg:min-h-0">
          {formatSubjectTrackLabel(subject)}
        </CardDescription>
        <CardTitle className="p-0 text-left text-xl text-white font-semibold leading-tight line-clamp-1">
          <Tooltip>
            <TooltipTrigger className="p-0 text-left text-xl text-white font-semibold line-clamp-1">
              {subject.name}
            </TooltipTrigger>
            <TooltipContent>
              <p>{subject.name}</p>
            </TooltipContent>
          </Tooltip>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex flex-col gap-1">
        <div className="flex items-center justify-between text-muted-foreground text-base">
          <span>Progresso</span>
          <span className="font-medium tabular-nums text-foreground/90">
            {subjectProgress.percentage}%
          </span>
        </div>
        <Progress
          value={subjectProgress.percentage}
          className="bg-secondary h-1.5 mb-3"
        />
        <Button
          asChild
          variant="default"
          className="w-full h-10"
        >
          <Link
            href={
              targetLessonId
                ? routes.lesson(targetLessonId)
                : routes.subject(subject.slug)
            }
            prefetch={false}
          >
            Retomar
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
});

export default HomeProgressItem;
