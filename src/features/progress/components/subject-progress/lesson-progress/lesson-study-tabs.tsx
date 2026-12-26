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
      {/* Mobile tablist */}
      <div
        role="tablist"
        aria-label="Seções da aula"
        className="mb-4 flex items-center gap-1 overflow-x-auto border-b border-border-subtle pb-2 lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "playlist"}
          onClick={() => setMobileTab("playlist")}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
            mobileTab === "playlist"
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <ListVideo className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Aulas</span>
          <span className="rounded bg-background/70 px-1.5 py-0.5 text-[11px] tabular-nums">
            {lessons.length}
          </span>
        </button>

        {STUDY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelectedMobile = mobileTab === tab.id;
          const badge = tab.id === "books" ? booksBadge : undefined;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelectedMobile}
              onClick={() => {
                setDesktopTab(tab.id);
                setMobileTab(tab.id);
              }}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                isSelectedMobile
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.mobileLabel ?? tab.label}</span>
              {badge ? (
                <span className="rounded bg-background/70 px-1.5 py-0.5 text-[11px] tabular-nums">
                  {badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Desktop tablist */}
      <div
        role="tablist"
        aria-label="Seções da aula"
        className="mb-4 hidden items-center gap-1 overflow-x-auto border-b border-border-subtle pb-2 lg:flex"
      >
        {STUDY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelectedDesktop = desktopTab === tab.id;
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
                isSelectedDesktop
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
              {badge ? (
                <span className="rounded bg-background/70 px-1.5 py-0.5 text-[11px] tabular-nums">
                  {badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="lg:hidden">
        {mobileTab === "playlist" ? (
          <LessonPlaylistPanel
            currentLesson={currentLesson}
            lessons={lessons}
            completedLessonIds={completedLessonIds}
            isLoading={isLoading}
            onToggleLessonProgress={onToggleLessonProgress}
            className="max-h-[32rem] overflow-hidden rounded-xl border border-border-subtle"
          />
        ) : (
          renderContent(mobileTab)
        )}
      </div>

      <div role="tabpanel" className="hidden lg:block">
        {renderContent(desktopTab)}
      </div>
    </section>
  );
});

export default LessonStudyTabs;
