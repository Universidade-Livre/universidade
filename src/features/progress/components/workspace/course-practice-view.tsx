"use client";

import LabsPanel from "@/features/learning/components/panels/labs-panel";
import QuestionsPanel from "@/features/learning/components/panels/questions-panel";
import { getSubjectResourceBundle } from "@/features/learning/lib/subject-resources";
import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import { FlaskConical, HelpCircle, PanelLeftOpen } from "lucide-react";
import { useMemo, useState } from "react";

interface CoursePracticeViewProps {
  course: Course;
}

export const CoursePracticeView = ({ course }: CoursePracticeViewProps) => {
  const { setMobileDrawerOpen } = useCourseWorkspaceActions();
  const [section, setSection] = useState<"labs" | "questions">("labs");
  const [selectedStage, setSelectedStage] = useState<number>(
    course.semesters[0]?.number ?? 1,
  );

  const stageSubjects = useMemo(() => {
    const sem = course.semesters.find((s) => s.number === selectedStage);
    return sem ? sem.subjects : [];
  }, [course.semesters, selectedStage]);

  const { labs, questions } = useMemo(() => {
    const stageLabs = [];
    const stageQuestions = [];

    for (const subject of stageSubjects) {
      const bundle = getSubjectResourceBundle(subject);
      for (const lab of bundle.labs) {
        stageLabs.push({
          lab,
          subjectName: subject.name,
          subjectSlug: subject.slug,
        });
      }
      for (const question of bundle.questions) {
        stageQuestions.push({
          question,
          subjectName: subject.name,
          subjectSlug: subject.slug,
        });
      }
    }

    return { labs: stageLabs, questions: stageQuestions };
  }, [stageSubjects]);

  return (
    <div className="min-h-0 w-full flex-1 lg:overflow-y-auto">
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 px-5 py-6 sm:px-8 sm:py-7">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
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
              Laboratórios e Questões
            </h1>
            <p className="max-w-2xl text-sm text-zinc-400">
              Selecione a etapa curricular para praticar com laboratórios guiados ou testar retenção conceitual.
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 p-1">
            <button
              type="button"
              onClick={() => setSection("labs")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                section === "labs"
                  ? "bg-zinc-800 text-zinc-50"
                  : "text-zinc-400 hover:text-zinc-200",
              )}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>{`Laboratórios (${labs.length})`}</span>
            </button>
            <button
              type="button"
              onClick={() => setSection("questions")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                section === "questions"
                  ? "bg-zinc-800 text-zinc-50"
                  : "text-zinc-400 hover:text-zinc-200",
              )}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{`Questões (${questions.length})`}</span>
            </button>
          </div>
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

        {section === "labs" ? (
          <LabsPanel key={`labs-stage-${selectedStage}`} entries={labs} />
        ) : (
          <QuestionsPanel
            key={`questions-stage-${selectedStage}`}
            entries={questions}
          />
        )}
      </div>
    </div>
  );
};

export default CoursePracticeView;
