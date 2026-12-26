"use client";

import { summarizeCourse } from "@/features/courses/lib/catalog";
import { StudyHubCourseCard } from "@/features/progress/components/courses-progress/study-hub/study-hub-course-card";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { computeCourseProgress } from "@/features/progress/lib/course-progress-summary";
import type { Course } from "@/shared/types/course/course.interface";
import { memo, useMemo } from "react";

interface StudyHubCoursesGridProps {
  courses: Course[];
}

export const StudyHubCoursesGrid = memo(
  ({ courses }: StudyHubCoursesGridProps) => {
    const { getSubjectLessonProgress } = useUserSubjectLessonProgress();

    const courseSummaries = useMemo(
      () =>
        courses.map((course) => ({
          course,
          summary: summarizeCourse(course),
        })),
      [courses],
    );

    return (
      <section aria-labelledby="trilhas-estudo" className="space-y-4">
        <h2
          id="trilhas-estudo"
          className="text-base font-semibold tracking-tight text-foreground sm:text-lg"
        >
          Trilhas de estudo
        </h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {courseSummaries.map(({ course, summary }) => {
            const metrics = computeCourseProgress(
              course,
              getSubjectLessonProgress,
            );

            return (
              <StudyHubCourseCard
                key={course.id}
                course={course}
                summary={summary}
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
