"use client";

import LessonBooksPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-books-panel";
import LessonNotesPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-notes-panel";
import LessonPlaylistPanel from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-panel";
import { useLessonStudyData } from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-context";
import LessonSubjectOverview from "@/features/progress/components/subject-progress/lesson-progress/lesson-subject-overview";
import { cn } from "@/shared/lib/utils";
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

function StudyTabButton({
  icon: Icon,
  label,
  badge,
  isSelected,
  onClick,
}: {
  icon: typeof Layers;
  label: string;
  badge?: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isSelected}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
        isSelected
          ? "bg-secondary text-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
      {Boolean(badge) && (
        <span className="rounded bg-background/70 px-1.5 py-0.5 text-[11px] tabular-nums">
          {badge}
        </span>
      )}
    </button>
  );
}

export const LessonStudyTabs = memo(function LessonStudyTabs() {
  const { subject, orderedLessons, currentLesson } = useLessonStudyData();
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
        className="mb-4 flex items-center gap-1 overflow-x-auto border-b border-border-subtle pb-2 lg:hidden"
      >
        <StudyTabButton
          icon={ListVideo}
          label="Aulas"
          badge={String(orderedLessons.length)}
          isSelected={mobileTab === "playlist"}
          onClick={() => setMobileTab("playlist")}
        />
        {STUDY_TABS.map((tab) => (
          <StudyTabButton
            key={tab.id}
            icon={tab.icon}
            label={tab.mobileLabel ?? tab.label}
            badge={tab.id === "books" ? booksBadge : undefined}
            isSelected={mobileTab === tab.id}
            onClick={() => {
              setDesktopTab(tab.id);
              setMobileTab(tab.id);
            }}
          />
        ))}
      </div>

      <div
        role="tablist"
        aria-label="Seções da aula"
        className="mb-4 hidden items-center gap-1 overflow-x-auto border-b border-border-subtle pb-2 lg:flex"
      >
        {STUDY_TABS.map((tab) => (
          <StudyTabButton
            key={tab.id}
            icon={tab.icon}
            label={tab.label}
            badge={tab.id === "books" ? booksBadge : undefined}
            isSelected={desktopTab === tab.id}
            onClick={() => {
              setDesktopTab(tab.id);
              setMobileTab(tab.id);
            }}
          />
        ))}
      </div>

      {mobileTab === "playlist" ? (
        <>
          <div role="tabpanel" className="lg:hidden">
            <LessonPlaylistPanel className="max-h-[32rem] overflow-hidden rounded-xl border border-border-subtle" />
          </div>

          <div role="tabpanel" className="hidden lg:block">
            {renderContent(desktopTab)}
          </div>
        </>
      ) : (
        <div role="tabpanel">{renderContent(desktopTab)}</div>
      )}
    </section>
  );
});

export default LessonStudyTabs;
