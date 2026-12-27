"use client";

import { useCourseWorkspaceActions } from "@/features/progress/components/workspace/course-workspace-context";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { ArrowLeft, LayoutList, PanelLeftClose, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo, useCallback } from "react";

interface SidebarHeaderProps {
  courseName: string;
  courseSlug: string;
  mode: "desktop" | "mobile";
  onNavigate?: () => void;
}

export const SidebarHeader = memo(function SidebarHeader({
  courseName,
  courseSlug,
  mode,
  onNavigate,
}: SidebarHeaderProps) {
  const pathname = usePathname();
  const { toggleSidebar, setMobileDrawerOpen } = useCourseWorkspaceActions();
  const planHref = routes.myCourse(courseSlug);
  const isPlanActive = pathname === planHref;

  const handleCloseMobile = useCallback(() => {
    setMobileDrawerOpen(false);
  }, [setMobileDrawerOpen]);

  return (
    <div className="shrink-0 space-y-3 border-b border-sidebar-border px-4 py-3.5">
      <div className="flex items-center justify-between gap-2">
        <Link
          href={routes.myCourse()}
          onClick={onNavigate}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Todas as formações</span>
        </Link>

        {mode === "desktop" ? (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Ocultar navegação lateral"
            title="Ocultar navegação lateral"
            className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:inline-flex"
          >
            <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCloseMobile}
            aria-label="Fechar navegação do curso"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>

      <h2 className="truncate text-sm font-semibold tracking-tight text-foreground">
        {courseName}
      </h2>

      <nav aria-label="Áreas do curso" className="space-y-0.5">
        <Link
          href={planHref}
          prefetch={false}
          onClick={onNavigate}
          aria-current={isPlanActive ? "page" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
            isPlanActive
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:bg-card hover:text-foreground",
          )}
        >
          <LayoutList
            aria-hidden="true"
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              isPlanActive ? "text-ubl-green" : "text-muted-foreground",
            )}
          />
          <span>Plano de estudos</span>
        </Link>
      </nav>
    </div>
  );
});
