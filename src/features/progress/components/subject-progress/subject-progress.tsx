import LessonProgress from "@/features/progress/components/subject-progress/lesson-progress/lesson-progress";
import SubjectProgressSidebar from "@/features/progress/components/subject-progress/subject-progress-sidebar";
import { Lesson } from "@/shared/types/course/lesson.interface";

interface SubjectProgressProps {
  currentLesson: Lesson;
  lessons: Lesson[];
}

export const SubjectProgress = ({ currentLesson, lessons }: SubjectProgressProps) => {
  return (
    <div className="min-h-[calc(100dvh-3.5rem)] h-auto lg:h-[calc(100vh-3.5rem)] overflow-x-hidden overflow-y-auto lg:overflow-y-hidden">
      <div className="w-full min-h-0 p-4 sm:p-6 max-w-360 mx-auto h-auto lg:h-full">
        <div className="min-h-0 rounded-lg border border-zinc-800/80 bg-card p-3 shadow-2xl shadow-black/45 ring-1 ring-zinc-700/40 sm:p-4 lg:h-full">
          <div className="min-h-0 grid grid-cols-1 gap-0 items-stretch lg:h-full lg:grid-cols-[minmax(0,5fr)_minmax(0,2fr)]">
            <LessonProgress lesson={currentLesson} />
            <SubjectProgressSidebar
              currentLesson={currentLesson}
              lessons={lessons}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectProgress;
