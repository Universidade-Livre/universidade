"use client";

import { getSubjectProgressStatus } from "@/features/courses/lib/subject-catalog";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import type { Lesson } from "@/shared/types/course/lesson.interface";
import { ArrowLeft, Play } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface SubjectDetailHeroProgressProps {
  lessons: Array<Pick<Lesson, "id" | "number">>;
}

export const SubjectDetailHeroProgress = ({
  lessons,
}: SubjectDetailHeroProgressProps) => {
  const { completedLessonIdSet } = useUserLessonProgress();

  const { subjectProgress, primaryCta } = useMemo(() => {
    const computed = computeSubjectProgressFromLessons(
      lessons,
      completedLessonIdSet,
    );
    const status = getSubjectProgressStatus(computed.completed, computed.total);
    const firstLesson = lessons[0] ?? null;
    const nextLesson =
      lessons.find((lesson) => !completedLessonIdSet.has(lesson.id)) ??
      firstLesson;

    if (!firstLesson) {
      return { subjectProgress: computed, primaryCta: null };
    }

    if (status === "completed") {
      return {
        subjectProgress: computed,
        primaryCta: {
          label: "Revisar curso",
          href: routes.lesson(firstLesson.id),
          variant: "success-subtle" as const,
        },
      };
    }

    if (status === "in_progress" && nextLesson) {
      return {
        subjectProgress: computed,
        primaryCta: {
          label: `Continuar · Aula ${nextLesson.number}`,
          href: routes.lesson(nextLesson.id),
          variant: "brand-blue" as const,
        },
      };
    }

    return {
      subjectProgress: computed,
      primaryCta: {
        label: "Iniciar curso",
        href: routes.lesson(firstLesson.id),
        variant: "brand" as const,
      },
    };
  }, [lessons, completedLessonIdSet]);

  return (
    <div className="space-y-4 border-t border-border-subtle pt-5">
      {lessons.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-muted-foreground">
              {`${subjectProgress.completed} de ${subjectProgress.total} aulas concluídas`}
            </span>
            <span className="font-semibold text-foreground">
              {`${subjectProgress.percentage}%`}
            </span>
          </div>
          <Progress
            value={subjectProgress.percentage}
            className="h-1.5 bg-muted"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {primaryCta && (
          <Button variant={primaryCta.variant} size="default" asChild>
            <Link href={primaryCta.href} prefetch={false}>
              <Play className="h-4 w-4" />
              <span>{primaryCta.label}</span>
            </Link>
          </Button>
        )}

        <Button variant="outline" size="default" asChild>
          <Link href={routes.subjects()}>
            <ArrowLeft className="h-4 w-4" />
            <span>Explorar catálogo</span>
          </Link>
        </Button>
      </div>
    </div>
  );
};
