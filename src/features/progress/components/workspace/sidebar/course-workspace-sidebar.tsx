"use client";

import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import type { Course } from "@/shared/types/course/course.interface";
import { CurriculumNav } from "./curriculum-nav";
import { SidebarFooter } from "./sidebar-footer";
import { SidebarHeader } from "./sidebar-header";

interface CourseWorkspaceSidebarProps {
  course: Course;
  onNavigate?: () => void;
  onCollapseDesktop?: () => void;
  onCloseMobile?: () => void;
}

export const CourseWorkspaceSidebar = ({
  course,
  onNavigate,
  onCollapseDesktop,
  onCloseMobile,
}: CourseWorkspaceSidebarProps) => {
  const { isAuthenticated, isSessionPending, getSubjectLessonProgress } =
    useUserSubjectLessonProgress();

  const showLoginPrompt = !isSessionPending && !isAuthenticated;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <SidebarHeader
        courseName={course.name}
        courseSlug={course.slug}
        onNavigate={onNavigate}
        onCollapseDesktop={onCollapseDesktop}
        onCloseMobile={onCloseMobile}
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
};

export default CourseWorkspaceSidebar;