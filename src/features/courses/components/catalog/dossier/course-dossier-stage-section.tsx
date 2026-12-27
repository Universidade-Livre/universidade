"use client";

import { CourseDossierSubjectCard } from "@/features/courses/components/catalog/dossier/course-dossier-subject-card";
import type { SemesterSummary } from "@/features/courses/lib/catalog";
import { formatDuration } from "@/shared/lib/time";
import { memo, type ReactNode } from "react";

interface CourseDossierStageSectionProps {
  courseSlug: string;
  semesterSummary: SemesterSummary;
  singleCourseMode: boolean;
  headerAction?: ReactNode;
}

export const CourseDossierStageSection = memo(
  ({
    courseSlug,
    semesterSummary,
    singleCourseMode,
    headerAction,
  }: CourseDossierStageSectionProps) => {
    const { semester } = semesterSummary;

    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {`Etapa ${semester.number}`}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums text-muted-foreground sm:text-sm">
              <span>{`${semesterSummary.subjectsCount} disciplinas`}</span>
              <span>{`${semesterSummary.lessonsCount} aulas`}</span>
              {semesterSummary.totalDurationSeconds > 0 && (
                <span>
                  {formatDuration(semesterSummary.totalDurationSeconds)}
                </span>
              )}
              {semesterSummary.booksCount > 0 && (
                <span>
                  {`${semesterSummary.booksCount} ${
                    semesterSummary.booksCount === 1
                      ? "livro indicado"
                      : "livros indicados"
                  }`}
                </span>
              )}
            </div>
          </div>

          {headerAction && (
            <div className="flex flex-wrap items-center gap-2.5">
              {headerAction}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {semester.subjects.map((subject) => (
            <CourseDossierSubjectCard
              key={subject.id}
              subject={subject}
              courseSlug={courseSlug}
              singleCourseMode={singleCourseMode}
            />
          ))}
        </div>
      </div>
    );
  },
);
