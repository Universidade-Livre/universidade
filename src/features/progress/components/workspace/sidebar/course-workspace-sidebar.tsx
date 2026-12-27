"use client";

import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import type { Course } from "@/shared/types/course/course.interface";
import { memo, useCallback } from "react";
import { CurriculumNav } from "./curriculum-nav";
import { SidebarFooter } from "./sidebar-footer";
import { SidebarHeader } from "./sidebar-header";

interface CourseWorkspaceSidebarProps {
  course: Course;
  mode: "desktop" | "mobile";
}

export const CourseWorkspaceSidebar = memo(function CourseWorkspaceSidebar({
  course,
  mode,
}: CourseWorkspaceSidebarProps) {
  const { setMobileDrawerOpen } = useCourseWorkspaceActions();
  const { isAuthenticated, isSessionPending, getSubjectLessonProgress } =
    useUserSubjectLessonProgress();

  const handleCloseMobile = useCallback(() => {
    setMobileDrawerOpen(false);
  }, [setMobileDrawerOpen]);

  const onNavigate = mode === "mobile" ? handleCloseMobile : undefined;
  const showLoginPrompt = !isSessionPending && !isAuthenticated;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <SidebarHeader
        courseName={course.name}
        courseSlug={course.slug}
        mode={mode}
        onNavigate={onNavigate}
      />

      <CurriculumNav
        courseSlug={course.slug}
        semesters={course.semesters}
        getSubjectLessonProgress={getSubjectLessonProgress}
        onNavigate={onNavigate}
      />

      <SidebarFooter
        courseSlug={course.slug}
        showLoginPrompt={showLoginPrompt}
        onNavigate={onNavigate}
      />
    </div>
  );
});

export default CourseWorkspaceSidebar;
