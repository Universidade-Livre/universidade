"use client";

import LessonNotesPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-notes-panel";
import LessonPlaylistPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-panel";
import LessonSubjectOverview from "@/features/progress/components/subject-progress/lesson-progress/lesson-subject-overview";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { SubjectResourceBundle } from "@/shared/types/learning/learning-resources.interface";
import {
  BookOpen,
  FileText,
  FlaskConical,
  HelpCircle,
  Layers,
  ListVideo,
  MessagesSquare,
  NotebookPen,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type StudyTab = "playlist" | "notes" | "resources";
type DesktopStudyTab = Exclude<StudyTab, "playlist">;

interface LessonStudyTabsProps {
  subject: Subject;
  bundle: SubjectResourceBundle;
  lessons: Lesson[];
  currentLesson: Lesson;
  completedLessonIds: ReadonlySet<string>;
  isLoading: boolean;
  onToggleLessonProgress: (lessonId: string) => void;
}

export const LessonStudyTabs = ({
  subject,
  bundle,
  lessons,
  currentLesson,
  completedLessonIds,
  isLoading,
  onToggleLessonProgress,
}: LessonStudyTabsProps) => {
  const [desktopTab, setDesktopTab] = useState<DesktopStudyTab>("notes");
  const [mobileTab, setMobileTab] = useState<StudyTab>("playlist");

  const studyTabs: ReadonlyArray<{
    id: DesktopStudyTab;
    label: string;
    icon: typeof Layers;
  }> = [
    { id: "notes", label: "Caderno desta aula", icon: NotebookPen },
    {
      id: "resources",
      label: "Materiais e pré-requisitos",
      icon: Layers,
    },
  ];

  const renderResourcesOverview = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href={routes.subjectReadings(subject.slug)}
          prefetch={false}
          className="flex items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 text-xs transition-colors hover:border-zinc-700 hover:bg-zinc-900/80"
        >
          <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
            <FileText className="h-4 w-4 text-zinc-400" />
            <span>Leituras técnicas</span>
          </span>
          <span className="font-mono text-zinc-500">
            {bundle.documents.length}
          </span>
        </Link>

        <Link
          href={routes.subjectLabs(subject.slug)}
          prefetch={false}
          className="flex items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 text-xs transition-colors hover:border-zinc-700 hover:bg-zinc-900/80"
        >
          <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
            <FlaskConical className="h-4 w-4 text-zinc-400" />
            <span>Laboratórios práticos</span>
          </span>
          <span className="font-mono text-zinc-500">{bundle.labs.length}</span>
        </Link>

        <Link
          href={routes.subjectQuestions(subject.slug)}
          prefetch={false}
          className="flex items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 text-xs transition-colors hover:border-zinc-700 hover:bg-zinc-900/80"
        >
          <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
            <HelpCircle className="h-4 w-4 text-zinc-400" />
            <span>Questões de fixação</span>
          </span>
          <span className="font-mono text-zinc-500">
            {bundle.questions.length}
          </span>
        </Link>

        <Link
          href={routes.subjectBooks(subject.slug)}
          prefetch={false}
          className="flex items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 text-xs transition-colors hover:border-zinc-700 hover:bg-zinc-900/80"
        >
          <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
            <BookOpen className="h-4 w-4 text-zinc-400" />
            <span>Bibliografia recomendada</span>
          </span>
          <span className="font-mono text-zinc-500">
            {bundle.curatedBooks.length}
          </span>
        </Link>

        <Link
          href={routes.subjectCommunity(subject.slug)}
          prefetch={false}
          className="flex items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 text-xs transition-colors hover:border-zinc-700 hover:bg-zinc-900/80"
        >
          <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
            <MessagesSquare className="h-4 w-4 text-zinc-400" />
            <span>Fórum da disciplina</span>
          </span>
          <span className="font-mono text-zinc-500">
            {bundle.discussions.length}
          </span>
        </Link>
      </div>

      <LessonSubjectOverview subject={subject} />
    </div>
  );

  const renderContent = (tab: DesktopStudyTab) => {
    switch (tab) {
      case "notes":
        return (
          <LessonNotesPanel
            key={currentLesson.id}
            lessonId={currentLesson.id}
            lessonName={currentLesson.name}
          />
        );
      case "resources":
        return renderResourcesOverview();
    }
  };

  return (
    <section aria-label="Apoio da aula" className="pb-8">
      <div
        role="tablist"
        aria-label="Seções da aula"
        className="mb-4 flex items-center gap-1 overflow-x-auto border-b border-zinc-800/80 pb-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "playlist"}
          onClick={() => setMobileTab("playlist")}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors lg:hidden",
            mobileTab === "playlist"
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200",
          )}
        >
          <ListVideo className="h-3.5 w-3.5" />
          <span>Aulas</span>
          <span className="rounded bg-zinc-700/70 px-1.5 py-0.5 font-mono text-[10px]">
            {lessons.length}
          </span>
        </button>

        {studyTabs.map((tab) => {
          const Icon = tab.icon;
          const isSelectedDesktop = desktopTab === tab.id;
          const isSelectedMobile = mobileTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelectedDesktop}
              onClick={() => {
                setDesktopTab(tab.id);
                setMobileTab(tab.id);
              }}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                isSelectedMobile
                  ? "bg-zinc-800 text-white lg:bg-transparent lg:text-zinc-400"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200",
                isSelectedDesktop && "lg:bg-zinc-800 lg:text-white",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="lg:hidden">
        {mobileTab === "playlist" ? (
          <LessonPlaylistPanel
            currentLesson={currentLesson}
            lessons={lessons}
            completedLessonIds={completedLessonIds}
            isLoading={isLoading}
            onToggleLessonProgress={onToggleLessonProgress}
            className="max-h-[32rem] overflow-hidden rounded-xl border border-zinc-800"
          />
        ) : (
          renderContent(mobileTab)
        )}
      </div>

      <div className="hidden lg:block">{renderContent(desktopTab)}</div>
    </section>
  );
};

export default LessonStudyTabs;
