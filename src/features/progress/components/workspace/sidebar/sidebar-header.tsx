"use client";

import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { ArrowLeft, LayoutList, PanelLeftClose, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo } from "react";

interface SidebarHeaderProps {
  courseName: string;
  courseSlug: string;
  onNavigate?: () => void;
  onCollapseDesktop?: () => void;
  onCloseMobile?: () => void;
}

export const SidebarHeader = memo(function SidebarHeader({
  courseName,
  courseSlug,
  onNavigate,
  onCollapseDesktop,
  onCloseMobile,
}: SidebarHeaderProps) {
  const pathname = usePathname();
  const planHref = routes.myCourse(courseSlug);
  const isPlanActive = pathname === planHref;

  return (
    <div className="shrink-0 space-y-3 border-b border-zinc-800 px-4 py-3.5">
      <div className="flex items-center justify-between gap-2">
        <Link
          href={routes.myCourse()}
          onClick={onNavigate}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Todas as formações</span>
        </Link>

        {onCollapseDesktop && (
          <button
            type="button"
            onClick={onCollapseDesktop}
            aria-label="Ocultar navegação lateral"
            title="Ocultar navegação lateral"
            className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white lg:inline-flex"
          >
            <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
          </button>
        )}

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar navegação do curso"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>

      <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-50">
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
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200",
          )}
        >
          <LayoutList
            aria-hidden="true"
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              isPlanActive ? "text-ubl-green" : "text-zinc-500",
            )}
          />
          <span>Plano de estudos</span>
        </Link>
      </nav>
    </div>
  );
});
