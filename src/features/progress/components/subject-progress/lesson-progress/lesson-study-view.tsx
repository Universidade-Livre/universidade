"use client";

import LessonActionBar from "@/features/progress/components/subject-progress/lesson-progress/lesson-action-bar";
import LessonPlaylistRail from "@/features/progress/components/subject-progress/lesson-progress/lesson-playlist-rail";
import LessonStudyTabs from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-tabs";
import LessonStudyToolbar from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-toolbar";
import { useCourseWorkspace } from "@/features/progress/components/workspace/course-workspace-context";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { VideoPlayer } from "@/shared/components/common/video-player";
import { routes } from "@/shared/lib/routes";
import { Course } from "@/shared/types/course/course.interface";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

interface LessonStudyViewProps {
  course: Course;
  subject: Subject;
  lessons: Lesson[];
  currentLesson: Lesson;
}

export const LessonStudyView = ({
  course,
  subject,
  lessons,
  currentLesson,
}: LessonStudyViewProps) => {
  const router = useRouter();
  const { isFocusMode, setMobileDrawerOpen, toggleFocusMode } =
    useCourseWorkspace();
  const { progress, toggleUserLessonProgress, isLoading } =
    useUserLessonProgress();

  const [isPlaylistOpen, setIsPlaylistOpen] = useState(true);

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

  const subjectProgress = useMemo(
    () => computeSubjectProgressFromLessons(orderedLessons, completedLessonIds),
    [orderedLessons, completedLessonIds],
  );

  const handleToggleLesson = useCallback(
    (lessonId: string) => {
      void toggleUserLessonProgress(lessonId);
    },
    [toggleUserLessonProgress],
  );

  const handleCompleteAndAdvance = useCallback(async () => {
    if (isLoading) {
      return;
    }
    if (!isCurrentCompleted) {
      await toggleUserLessonProgress(currentLesson.id);
    }
    if (nextLesson) {
      router.push(
        routes.myCourseLesson(
          nextLesson.info.course.slug,
          nextLesson.info.semester.number,
          nextLesson.info.subject.number,
          nextLesson.number,
        ),
      );
    }
  }, [
    isLoading,
    isCurrentCompleted,
    toggleUserLessonProgress,
    currentLesson.id,
    nextLesson,
    router,
  ]);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:overflow-y-auto">
        <LessonStudyToolbar
          lesson={currentLesson}
          isFocusMode={isFocusMode}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
          onToggleFocusMode={toggleFocusMode}
        />

        <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-4 sm:px-6 sm:py-5">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
            <VideoPlayer key={currentLesson.id} url={currentLesson.embedUrl} />
          </div>

          <LessonActionBar
            currentLesson={currentLesson}
            totalLessons={orderedLessons.length}
            previousLesson={previousLesson}
            nextLesson={nextLesson}
            isCompleted={isCurrentCompleted}
            isLoading={isLoading}
            onToggleCompleted={() => handleToggleLesson(currentLesson.id)}
            onCompleteAndAdvance={() => void handleCompleteAndAdvance()}
          />

          <LessonStudyTabs
            course={course}
            subject={subject}
            lessons={orderedLessons}
            currentLesson={currentLesson}
            completedLessonIds={completedLessonIds}
            subjectProgress={subjectProgress}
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
        onOpen={() => setIsPlaylistOpen(true)}
        onClose={() => setIsPlaylistOpen(false)}
        onToggleLessonProgress={handleToggleLesson}
      />
    </div>
  );
};

export default LessonStudyView;
