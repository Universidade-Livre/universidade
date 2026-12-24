"use client";

import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import type { Course } from "@/shared/types/course/course.interface";
import { Play } from "lucide-react";
import Link from "next/link";
import { memo, useMemo } from "react";

type CourseSubject = Course["semesters"][number]["subjects"][number];

const RecentSubjectCard = memo(
  ({
    subject,
    targetLessonId,
    completed,
    total,
    percentage,
  }: {
    subject: CourseSubject;
    targetLessonId: string | null;
    completed: number;
    total: number;
    percentage: number;
  }) => {
    const primaryTrack = subject.tracks[0];
    const trackHeader =
      subject.tracks.length > 1
        ? subject.tracks
            .map((track) => track.course.alternativeName || track.course.name)
            .join(" · ")
        : primaryTrack
          ? primaryTrack.course.alternativeName || primaryTrack.course.name
          : (subject.category ?? "Curso livre");

    return (
      <Link
        href={
          targetLessonId
            ? routes.lesson(targetLessonId)
            : routes.subject(subject.slug)
        }
        prefetch={false}
        className="group flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-card p-4 transition-colors hover:border-blue-400/50 hover:bg-zinc-900"
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
            <span className="truncate">{trackHeader}</span>
            {subject.tracks.length === 1 && primaryTrack ? (
              <span className="shrink-0 tabular-nums text-zinc-400">
                {`Etapa ${primaryTrack.semester.number}`}
              </span>
            ) : null}
          </div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100 group-hover:text-white">
            {subject.name}
          </h3>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="tabular-nums text-zinc-400">
              {`${completed}/${total} aulas`}
            </span>
            <span className="font-medium tabular-nums text-blue-400">
              {`${percentage}%`}
            </span>
          </div>
          <Progress value={percentage} className="h-1.5 bg-zinc-800" />
          <div className="flex items-center justify-end pt-1 text-xs font-medium text-blue-400 group-hover:text-blue-300">
            <span className="inline-flex items-center gap-1.5">
              <Play className="h-3 w-3 fill-current" />
              <span>Retomar</span>
            </span>
          </div>
        </div>
      </Link>
    );
  },
);

export const StudyHubRecentSubjects = memo(() => {
  const {
    subjects: activeSubjects,
    getSubjectLessonProgress,
    getSubjectResumeLessonId,
    isLoading,
  } = useUserSubjectLessonProgress();

  const recentItems = useMemo(() => {
    const items: Array<{
      subject: CourseSubject;
      completed: number;
      total: number;
      percentage: number;
      targetLessonId: string | null;
    }> = [];

    for (const subject of activeSubjects) {
      const prog = getSubjectLessonProgress(subject.id, subject.lessons);
      if (prog.completed > 0 && prog.completed < prog.total) {
        items.push({
          subject,
          completed: prog.completed,
          total: prog.total,
          percentage: prog.percentage,
          targetLessonId: getSubjectResumeLessonId(subject),
        });
        if (items.length === 3) {
          break;
        }
      }
    }

    return items;
  }, [activeSubjects, getSubjectLessonProgress, getSubjectResumeLessonId]);

  if (isLoading || recentItems.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="retomar-estudos" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2
          id="retomar-estudos"
          className="text-base font-semibold tracking-tight text-zinc-100 sm:text-lg"
        >
          Continuar de onde parou
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {recentItems.map((item) => (
          <RecentSubjectCard
            key={item.subject.id}
            subject={item.subject}
            targetLessonId={item.targetLessonId}
            completed={item.completed}
            total={item.total}
            percentage={item.percentage}
          />
        ))}
      </div>
    </section>
  );
});
