"use client";

import {
  CourseWorkspaceProvider,
  useCourseWorkspace,
} from "@/features/progress/components/workspace/course-workspace-context";
import CourseWorkspaceSidebar from "@/features/progress/components/workspace/course-workspace-sidebar";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { cn } from "@/shared/lib/utils";
import { Course } from "@/shared/types/course/course.interface";
import { PanelLeftOpen } from "lucide-react";
import { ReactNode } from "react";

interface CourseWorkspaceShellProps {
  course: Course;
  children: ReactNode;
}

const WorkspaceFrame = ({
  course,
  children,
}: CourseWorkspaceShellProps) => {
  const {
    isSidebarOpen,
    isMobileDrawerOpen,
    isFocusMode,
    toggleSidebar,
    setMobileDrawerOpen,
  } = useCourseWorkspace();

  const showDesktopSidebar = isSidebarOpen && !isFocusMode;

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] w-full bg-background lg:h-[calc(100dvh-3.5rem)] lg:overflow-hidden">
      <aside
        aria-label="Navegação do curso"
        className={cn(
          "hidden shrink-0 transition-[width] duration-150 ease-out lg:flex lg:flex-col",
          isFocusMode
            ? "w-0 overflow-hidden border-r-0"
            : showDesktopSidebar
              ? "w-72 border-r border-zinc-800 xl:w-76"
              : "w-11 border-r border-zinc-800 bg-sidebar",
        )}
      >
        {showDesktopSidebar && (
          <div className="h-full w-72 xl:w-76">
            <CourseWorkspaceSidebar
              course={course}
              onCollapseDesktop={toggleSidebar}
            />
          </div>
        )}
        {!showDesktopSidebar && !isFocusMode && (
          <div className="flex h-full w-11 flex-col items-center py-3">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Mostrar trilha do curso"
              title="Mostrar trilha do curso"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>

      <Dialog open={isMobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <DialogContent
          showCloseButton={false}
          className="fixed inset-y-0 left-0 top-0 h-dvh w-[min(20rem,88vw)] max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-y-0 border-l-0 border-r border-zinc-800 bg-sidebar p-0 shadow-2xl data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left sm:max-w-none lg:hidden"
        >
          <DialogTitle className="sr-only">
            {`Navegação do curso ${course.name}`}
          </DialogTitle>
          <CourseWorkspaceSidebar
            course={course}
            onNavigate={() => setMobileDrawerOpen(false)}
            onCloseMobile={() => setMobileDrawerOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:overflow-hidden">
        {children}
      </div>
    </div>
  );
};

export const CourseWorkspaceShell = ({
  course,
  children,
}: CourseWorkspaceShellProps) => {
  return (
    <CourseWorkspaceProvider>
      <WorkspaceFrame course={course}>{children}</WorkspaceFrame>
    </CourseWorkspaceProvider>
  );
};

export default CourseWorkspaceShell;
