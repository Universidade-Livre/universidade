"use client";

import LessonActionBar from "@/features/progress/components/subject-progress/lesson-progress/lesson-action-bar";
import LessonPlaylistRail from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-rail";
import {
  LessonStudyProvider,
  useLessonStudyData,
} from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-context";
import LessonStudyTabs from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-tabs";
import LessonStudyToolbar from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-toolbar";
import { VideoPlayer } from "@/shared/components/common/video-player";
import type { Lesson } from "@/shared/types/course/lesson.interface";
import type { Subject } from "@/shared/types/course/subject.interface";
import { memo } from "react";

interface LessonStudyViewProps {
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
}

const LessonVideoSlot = memo(function LessonVideoSlot() {
  const { currentLesson } = useLessonStudyData();
  return <VideoPlayer key={currentLesson.id} url={currentLesson.embedUrl} />;
});

export const LessonStudyView = memo(function LessonStudyView({
  subject,
  lessons,
  currentLesson,
}: LessonStudyViewProps) {
  return (
    <LessonStudyProvider
      subject={subject}
      lessons={lessons}
      currentLesson={currentLesson}
    >
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:overflow-y-auto">
          <LessonStudyToolbar />

          <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-4 sm:px-6 sm:py-5">
            <LessonVideoSlot />
            <LessonActionBar />
            <LessonStudyTabs />
          </div>
        </div>

        <LessonPlaylistRail />
      </div>
    </LessonStudyProvider>
  );
});

export default LessonStudyView;
