"use client";

import CommunityDebatePanel from "@/features/learning/components/panels/community-debate-panel";
import { getSubjectResourceBundle } from "@/features/learning/lib/subject-resources";
import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import { PanelLeftOpen } from "lucide-react";
import { useMemo, useState } from "react";

interface CourseCommunityViewProps {
  course: Course;
}

export const CourseCommunityView = ({ course }: CourseCommunityViewProps) => {
  const { setMobileDrawerOpen } = useCourseWorkspaceActions();
  const [selectedStage, setSelectedStage] = useState<number>(
    course.semesters[0]?.number ?? 1,
  );

  const stageSubjects = useMemo(() => {
    const sem = course.semesters.find((s) => s.number === selectedStage);
    return sem ? sem.subjects : [];
  }, [course.semesters, selectedStage]);

  const discussions = useMemo(() => {
    const list = [];
    for (const subject of stageSubjects) {
      const bundle = getSubjectResourceBundle(subject);
      for (const thread of bundle.discussions) {
        list.push({
          thread,
          subjectName: subject.name,
        });
      }
    }
    return list;
  }, [stageSubjects]);

  return (
    <div className="min-h-0 w-full flex-1 lg:overflow-y-auto">
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 px-5 py-6 sm:px-8 sm:py-7">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2">
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="mb-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200"
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
              <span>Navegação do curso</span>
            </button>
          </div>
          <p className="text-xs font-medium text-zinc-400">{course.name}</p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
            Fórum e Comunidade Acadêmica
          </h1>
          <p className="max-w-2xl text-sm text-zinc-400">
            Discussões organizadas por etapa curricular para tirar dúvidas, compartilhar soluções e formar grupos de estudo.
          </p>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
        {course.semesters.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-800/80 pb-4">
            {course.semesters.map((sem) => (
              <button
                key={sem.id}
                type="button"
                onClick={() => setSelectedStage(sem.number)}
                className={cn(
                  "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  selectedStage === sem.number
                    ? "border-zinc-700 bg-zinc-800 text-zinc-50"
                    : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200",
                )}
              >
                {`Etapa ${sem.number}`}
              </button>
            ))}
          </div>
        )}

        <CommunityDebatePanel
          key={`comm-stage-${selectedStage}`}
          entries={discussions}
          subjectOptions={stageSubjects.map((s) => ({
            slug: s.slug,
            name: s.name,
          }))}
        />
      </div>
    </div>
  );
};

export default CourseCommunityView;
