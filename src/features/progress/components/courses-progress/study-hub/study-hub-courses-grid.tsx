"use client";

import { StudyHubCourseCard } from "@/features/progress/components/courses-progress/study-hub/study-hub-course-card";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import {
  computeStudyHubCourseProgress,
  type StudyHubCourseItem,
} from "@/features/progress/lib/course-progress-summary";
import { memo } from "react";

interface StudyHubCoursesGridProps {
  courses: StudyHubCourseItem[];
}

export const StudyHubCoursesGrid = memo(
  ({ courses }: StudyHubCoursesGridProps) => {
    const { getSubjectLessonProgress } = useUserSubjectLessonProgress();

    return (
      <section aria-labelledby="trilhas-estudo" className="space-y-4">
        <h2
          id="trilhas-estudo"
          className="text-base font-semibold tracking-tight text-foreground sm:text-lg"
        >
          Trilhas de estudo
        </h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {courses.map((course) => {
            const metrics = computeStudyHubCourseProgress(
              course,
              getSubjectLessonProgress,
            );

            return (
              <StudyHubCourseCard
                key={course.id}
                course={course}
                completedLessons={metrics.completedLessons}
                totalLessons={metrics.totalLessons}
                percentage={metrics.percentage}
              />
            );
          })}
        </div>
      </section>
    );
  },
);
