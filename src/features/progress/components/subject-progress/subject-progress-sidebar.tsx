"use client";

import SubjectProgressSidebarItem from "@/features/progress/components/subject-progress/subject-progress-sidebar-item";
import { Progress } from "@/shared/components/ui/progress";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Skeleton } from "@/shared/components/ui/skeleton";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { routes } from "@/shared/lib/routes";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

interface SubjectProgressSidebarProps {
  currentLesson: Lesson;
  lessons: Lesson[];
}

const SubjectProgressSidebar = ({ currentLesson, lessons }: SubjectProgressSidebarProps) => {
  const router = useRouter();
  const { progress, toggleUserLessonProgress, isLoading } = useUserLessonProgress();

  const completedLessonIds = useMemo(
    () => new Set(progress.lessons),
    [progress.lessons],
  );

  const subjectProgress = useMemo(
    () => computeSubjectProgressFromLessons(lessons, completedLessonIds),
    [lessons, completedLessonIds],
  );

  return (
    <aside className="flex min-h-0 flex-col gap-4 p-4 sm:p-6 lg:h-full">
      <div className="flex items-center justify-between pr-2">
        <h3 className="text-lg font-semibold text-zinc-100">
          Playlist de Aulas
        </h3>
        <span className="text-sm font-semibold text-zinc-200">
          {isLoading ? (
            <Skeleton className="h-4 w-20 rounded-sm bg-zinc-300/25" />
          ) : (
            `${subjectProgress.completed} de ${subjectProgress.total}`
          )}
        </span>
      </div>
      <Progress value={subjectProgress.percentage} />
      <div className="flex min-h-0 flex-1 flex-col">
        <ScrollArea
          type="always"
          className="h-[55vh] sm:h-[60vh] lg:h-full w-full overflow-hidden"
          viewportClassName="overscroll-y-contain"
        >
          <ul className="space-y-2 pr-4">
            {lessons.map((lesson) => (
              <SubjectProgressSidebarItem
                key={lesson.id}
                lesson={lesson}
                isSelected={currentLesson.number === lesson.number}
                isCompleted={completedLessonIds.has(lesson.id)}
                isToggleDisabled={isLoading}
                onSelect={(nextLesson) => {
                  router.push(
                    routes.myCourseLesson(
                      nextLesson.info.course.slug,
                      nextLesson.info.semester.number,
                      nextLesson.info.subject.number,
                      nextLesson.number,
                    ),
                  );
                }}
                onToggleUserLessonProgress={(lessonId) => {
                  void toggleUserLessonProgress(lessonId);
                }}
              />
            ))}
          </ul>
        </ScrollArea>
      </div>
    </aside>
  );
};

export default SubjectProgressSidebar;
