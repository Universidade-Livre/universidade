"use client";

import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { CourseCurriculumSection } from "@/features/progress/components/workspace/dashboard/course-curriculum-section";
import { CourseDashboardHeader } from "@/features/progress/components/workspace/dashboard/course-dashboard-header";
import { Separator } from "@/shared/components/ui/separator";
import { cn } from "@/shared/lib/utils";
import type { Course } from "@/shared/types/course/course.interface";
import { useMemo } from "react";

interface CourseProgressDashboardProps {
  course: Course;
}

export const CourseProgressDashboard = ({
  course,
}: CourseProgressDashboardProps) => {
  const theme = useMemo(() => getCourseVisualTheme(course.slug), [course.slug]);

  return (
    <div className="flex w-full flex-col">
      <CourseDashboardHeader course={course} theme={theme} />

      <Separator
        className={cn("data-[orientation=horizontal]:h-0.5", theme.accentBar)}
      />

      <CourseCurriculumSection
        course={course}
        activeTabClass={theme.activeTab}
      />
    </div>
  );
};

export default CourseProgressDashboard;
