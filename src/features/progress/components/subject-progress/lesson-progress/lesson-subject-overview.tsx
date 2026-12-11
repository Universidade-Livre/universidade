import { routes } from "@/shared/lib/routes";
import { Course } from "@/shared/types/course/course.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { UserSubjectLessonProgress } from "@/shared/types/user-progress/user-subject-lesson-progress.interface";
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
