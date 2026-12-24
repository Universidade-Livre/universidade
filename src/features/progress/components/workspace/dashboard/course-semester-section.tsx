"use client";

import SubjectProgressTile from "@/features/progress/components/workspace/subject-progress-tile";
import type { SemesterWithProgress } from "@/features/progress/lib/course-progress";
import { Progress } from "@/shared/components/ui/progress";
import { memo } from "react";

interface CourseSemesterSectionProps {
  semesterEntry: SemesterWithProgress;
  getSubjectResumeLessonId: (subject: {
    id: string;
    firstLessonId: string | null;
  }) => string | null;
}

export const CourseSemesterSection = memo(
  ({
    semesterEntry,
    getSubjectResumeLessonId,
  }: CourseSemesterSectionProps) => (
    <section
      id={`etapa-${semesterEntry.semester.number}`}
      className="space-y-3.5"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-3">
          <h2 className="text-lg font-semibold text-white">
            {`Etapa ${semesterEntry.semester.number}`}
          </h2>
          <span className="text-xs text-zinc-400">
            {`${semesterEntry.completedSubjects}/${semesterEntry.subjects.length} disciplinas`}
          </span>
        </div>

        <div className="flex items-center gap-3 sm:min-w-52">
          <span className="font-mono text-xs text-zinc-400">
            {`${semesterEntry.completedLessons}/${semesterEntry.totalLessons} aulas`}
          </span>
          <Progress
            value={semesterEntry.percentage}
            className="h-1.5 flex-1 bg-zinc-800/90"
          />
          <span className="w-9 text-right font-mono text-xs font-medium text-zinc-200">
            {`${semesterEntry.percentage}%`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {semesterEntry.subjects.map((item) => (
          <SubjectProgressTile
            key={item.subject.id}
            subject={item.subject}
            completed={item.progress.completed}
            total={item.progress.total}
            percentage={item.progress.percentage}
            status={item.status}
            resumeLessonId={getSubjectResumeLessonId(item.subject)}
          />
        ))}
      </div>
    </section>
  ),
);
