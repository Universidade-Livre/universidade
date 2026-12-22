"use client";

import LessonProgressBreadcrumb from "@/features/progress/components/subject-progress/lesson-progress/lesson-progress-breadcrumb";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Subject } from "@/shared/types/course/subject.interface";
import {
  ArrowLeft,
  FileText,
  FlaskConical,
  HelpCircle,
  Maximize2,
  Minimize2,
} from "lucide-react";
import Link from "next/link";

interface LessonStudyToolbarProps {
  subject: Subject;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
}

export const LessonStudyToolbar = ({
  subject,
  isFocusMode,
  onToggleFocusMode,
}: LessonStudyToolbarProps) => {
  return (
    <div className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-zinc-800/90 bg-zinc-950/95 px-3 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          asChild
          variant="ghost"
          size="icon-sm"
          className="text-zinc-400 hover:bg-zinc-900 hover:text-white"
        >
          <Link
            href={routes.subject(subject.slug)}
            prefetch={false}
            aria-label="Voltar para o plano da disciplina"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>

        <LessonProgressBreadcrumb subject={subject} />
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <div className="hidden items-center gap-1 md:flex">
          <Link
            href={routes.subjectReadings(subject.slug)}
            prefetch={false}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <FileText className="h-3 w-3 text-zinc-400" />
            <span>Leituras</span>
          </Link>
          <Link
            href={routes.subjectLabs(subject.slug)}
            prefetch={false}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <FlaskConical className="h-3 w-3 text-zinc-400" />
            <span>Lab</span>
          </Link>
          <Link
            href={routes.subjectQuestions(subject.slug)}
            prefetch={false}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <HelpCircle className="h-3 w-3 text-zinc-400" />
            <span>Questões</span>
          </Link>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleFocusMode}
          aria-pressed={isFocusMode}
          className={cn(
            "cursor-pointer gap-1.5 text-xs",
            isFocusMode
              ? "bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
              : "text-zinc-400 hover:bg-zinc-900 hover:text-white",
          )}
        >
          {isFocusMode ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair do foco</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Modo foco</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default LessonStudyToolbar;
