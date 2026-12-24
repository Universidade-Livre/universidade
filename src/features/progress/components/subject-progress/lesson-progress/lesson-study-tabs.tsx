"use client";

import LessonBooksPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-books-panel";
import LessonNotesPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-notes-panel";
import LessonPlaylistPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-panel";
import LessonSubjectOverview from "@/features/progress/components/subject-progress/lesson-progress/lesson-subject-overview";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { BookOpen, Layers, ListVideo, NotebookPen } from "lucide-react";
import { memo, useState } from "react";

type StudyTab = "playlist" | "overview" | "books" | "notes";
type DesktopStudyTab = Exclude<StudyTab, "playlist">;

const STUDY_TABS: ReadonlyArray<{
  id: DesktopStudyTab;
  label: string;
  mobileLabel?: string;
  icon: typeof Layers;
}> = [
  {
    id: "overview",
    label: "Sobre a disciplina",
    mobileLabel: "Disciplina",
    icon: Layers,
  },
  {
    id: "books",
    label: "Bibliografia",
    icon: BookOpen,
  },
  { id: "notes", label: "Anotações", icon: NotebookPen },
];

interface LessonStudyTabsProps {
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
  completedLessonIds: ReadonlySet<string>;
  isLoading: boolean;
  onToggleLessonProgress: (lessonId: string) => void;
}

export const LessonStudyTabs = memo(({
  subject,
  lessons,
  currentLesson,
  completedLessonIds,
  isLoading,
  onToggleLessonProgress,
}: LessonStudyTabsProps) => {
  const [desktopTab, setDesktopTab] = useState<DesktopStudyTab>("overview");
  const [mobileTab, setMobileTab] = useState<StudyTab>("playlist");

  const booksBadge =
    subject.books.length > 0 ? String(subject.books.length) : undefined;

  const renderContent = (tab: DesktopStudyTab) => {
    switch (tab) {
      case "books":
        return <LessonBooksPanel books={subject.books} />;
      case "notes":
        return (
          <LessonNotesPanel
            key={currentLesson.id}
            lessonId={currentLesson.id}
            lessonName={currentLesson.name}
          />
        );
      case "overview":
        return <LessonSubjectOverview subject={subject} />;
    }
  };

  return (
    <section aria-label="Conteúdo complementar da aula" className="pb-6">
      <div
        role="tablist"
        aria-label="Seções da aula"
        className="mb-4 flex items-center gap-1 overflow-x-auto border-b border-zinc-800 pb-2"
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
              : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200",
          )}
        >
          <ListVideo className="h-3.5 w-3.5" />
          <span>Aulas</span>
          <span className="rounded bg-zinc-700/70 px-1.5 py-0.5 text-[10px] tabular-nums">
            {lessons.length}
          </span>
        </button>

        {STUDY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelectedDesktop = desktopTab === tab.id;
          const isSelectedMobile = mobileTab === tab.id;
          const badge = tab.id === "books" ? booksBadge : undefined;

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
                  : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200",
                isSelectedDesktop && "lg:bg-zinc-800 lg:text-white",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.mobileLabel ? (
                <>
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </>
              ) : (
                <span>{tab.label}</span>
              )}
              {badge && (
                <span className="rounded bg-zinc-700/70 px-1.5 py-0.5 text-[10px] tabular-nums">
                  {badge}
                </span>
              )}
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
});

export default LessonStudyTabs;
