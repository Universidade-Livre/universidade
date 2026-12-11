import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { Course } from "@/shared/types/course/course.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface LessonSubjectOverviewProps {
  course: Course;
  subject: Subject;
  subjectProgress: UserSubjectLessonProgress;
}

export const LessonSubjectOverview = ({
  course,
  subject,
  subjectProgress,
}: LessonSubjectOverviewProps) => {
  const prerequisiteLinks = useMemo(() => {
    const byId = new Map<string, { semesterNumber: number; subject: Subject }>();
    for (const semester of course.semesters) {
      for (const item of semester.subjects) {
        byId.set(item.id, { semesterNumber: semester.number, subject: item });
      }
    }

    return subject.prerequisites.map((prereq) => ({
      ...prereq,
      resolved: byId.get(prereq.id) ?? null,
    }));
  }, [course.semesters, subject.prerequisites]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-zinc-100">
              {subject.name}
            </h3>
            <p className="text-xs text-zinc-400">
              {`Etapa ${subject.info.semester.number} de ${course.name} · ${subject.lessons} aulas · ${formatDuration(subject.lessonsDurationSeconds)} no total`}
            </p>
          </div>
          <Link
            href={routes.myCourseSemester(
              course.slug,
              subject.info.semester.number,
            )}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <span>Ver todas da Etapa</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">Progresso na disciplina</span>
            <span className="font-medium tabular-nums text-zinc-200">
              {`${subjectProgress.completed} de ${subjectProgress.total} aulas (${subjectProgress.percentage}%)`}
            </span>
          </div>
          <Progress
            value={subjectProgress.percentage}
            className="h-1.5 bg-zinc-800"
          />
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-card p-4">
        <h4 className="text-xs font-semibold text-zinc-300">
          Pré-requisitos recomendados
        </h4>
        {prerequisiteLinks.length === 0 ? (
          <p className="mt-2 text-xs text-zinc-400">
            Disciplina sem pré-requisitos formais neste currículo.
          </p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {prerequisiteLinks.map((prereq) =>
              prereq.resolved ? (
                <Link
                  key={prereq.id}
                  href={routes.myCourseSubject(
                    course.slug,
                    prereq.resolved.semesterNumber,
                    prereq.resolved.subject.number,
                  )}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-blue-400/50 hover:text-white"
                >
                  <span>{prereq.name}</span>
                  <span className="text-[11px] text-zinc-400">
                    {`E${prereq.resolved.semesterNumber}`}
                  </span>
                </Link>
              ) : (
                <span
                  key={prereq.id}
                  className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300"
                >
                  {prereq.name}
                </span>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonSubjectOverview;
