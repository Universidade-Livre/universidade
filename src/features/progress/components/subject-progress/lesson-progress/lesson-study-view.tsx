"use client";

import LessonActionBar from "@/features/progress/components/subject-progress/lesson-progress/lesson-action-bar";
import LessonPlaylistRail from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-rail";
import LessonStudyTabs from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-tabs";
import LessonStudyToolbar from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-toolbar";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { VideoPlayer } from "@/shared/components/common/video-player";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { memo, useCallback, useMemo, useState } from "react";

interface LessonStudyViewProps {
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
}

export const LessonStudyView = memo(({
  subject,
  lessons,
  currentLesson,
}: LessonStudyViewProps) => {
  const { progress, toggleUserLessonProgress, isLoading } =
    useUserLessonProgress();

  const [isPlaylistOpen, setIsPlaylistOpen] = useState(true);
  const [isFocusMode, setIsFocusMode] = useState(false);

  const orderedLessons = useMemo(
    () => [...lessons].sort((a, b) => a.number - b.number),
    [lessons],
  );

  const currentIndex = useMemo(
    () => orderedLessons.findIndex((item) => item.id === currentLesson.id),
    [orderedLessons, currentLesson.id],
  );

  const previousLesson =
    currentIndex > 0 ? orderedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < orderedLessons.length - 1
      ? orderedLessons[currentIndex + 1]
      : null;

  const completedLessonIds = useMemo(
    () => new Set(progress.lessons),
    [progress.lessons],
  );

  const isCurrentCompleted = completedLessonIds.has(currentLesson.id);

  const handleToggleLesson = useCallback(
    (lessonId: string) => {
      void toggleUserLessonProgress(lessonId);
    },
    [toggleUserLessonProgress],
  );

  const handleToggleCurrentCompleted = useCallback(() => {
    void toggleUserLessonProgress(currentLesson.id);
  }, [currentLesson.id, toggleUserLessonProgress]);

  const handleToggleFocusMode = useCallback(() => {
    setIsFocusMode((prev) => !prev);
  }, []);

  const handleOpenPlaylist = useCallback(() => {
    setIsPlaylistOpen(true);
  }, []);

  const handleClosePlaylist = useCallback(() => {
    setIsPlaylistOpen(false);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:overflow-y-auto">
        <LessonStudyToolbar
          subject={subject}
          isFocusMode={isFocusMode}
          onToggleFocusMode={handleToggleFocusMode}
        />

        <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-4 sm:px-6 sm:py-5">
          <VideoPlayer key={currentLesson.id} url={currentLesson.embedUrl} />

          <LessonActionBar
            currentLesson={currentLesson}
            previousLesson={previousLesson}
            nextLesson={nextLesson}
            isCompleted={isCurrentCompleted}
            onToggleCompleted={handleToggleCurrentCompleted}
          />

          <LessonStudyTabs
            subject={subject}
            lessons={orderedLessons}
            currentLesson={currentLesson}
            completedLessonIds={completedLessonIds}
            isLoading={isLoading}
            onToggleLessonProgress={handleToggleLesson}
          />
        </div>
      </div>

      <LessonPlaylistRail
        currentLesson={currentLesson}
        lessons={orderedLessons}
        completedLessonIds={completedLessonIds}
        isLoading={isLoading}
        isOpen={isPlaylistOpen}
        isFocusMode={isFocusMode}
        onOpen={handleOpenPlaylist}
        onClose={handleClosePlaylist}
        onToggleLessonProgress={handleToggleLesson}
      />
    </div>
  );
});

export default LessonStudyView;
