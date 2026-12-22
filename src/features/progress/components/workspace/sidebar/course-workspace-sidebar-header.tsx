"use client";

import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import {
  ArrowLeft,
  BookOpen,
  FlaskConical,
  LayoutList,
  MessagesSquare,
  PanelLeftClose,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo } from "react";

const COURSE_NAV_ITEMS = [
  {
    key: "plan",
    label: "Plano de estudos",
    icon: LayoutList,
    exact: true,
    getHref: (slug: string) => routes.myCourse(slug),
  },
  {
    key: "practice",
    label: "Labs e questões",
    icon: FlaskConical,
    exact: false,
    getHref: (slug: string) => routes.coursePractice(slug),
  },
  {
    key: "library",
    label: "Biblioteca e leituras",
    icon: BookOpen,
    exact: false,
    getHref: (slug: string) => routes.courseLibrary(slug),
  },
  {
    key: "community",
    label: "Fórum do curso",
    icon: MessagesSquare,
    exact: false,
    getHref: (slug: string) => routes.courseCommunity(slug),
  },
] as const;

interface CourseAreaNavProps {
  courseSlug: string;
  onNavigate?: () => void;
}

const CourseAreaNav = ({ courseSlug, onNavigate }: CourseAreaNavProps) => {
  const pathname = usePathname();

  return (
    <nav aria-label="Áreas do curso" className="space-y-0.5">
      {COURSE_NAV_ITEMS.map(({ key, label, icon: Icon, exact, getHref }) => {
        const href = getHref(courseSlug);
        const isActive = exact ? pathname === href : pathname.startsWith(href);

        return (
          <Link
            key={key}
            href={href}
            prefetch={false}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
              isActive
                ? "bg-surface-elevated text-white"
                : "text-zinc-400 hover:bg-surface-tertiary hover:text-zinc-200",
            )}
          >
            <Icon
              aria-hidden="true"
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                isActive ? "text-ubl-green" : "text-zinc-500",
              )}
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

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
  return (
    <div className="shrink-0 space-y-3 border-b border-border-subtle px-4 py-3.5">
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
            className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-surface-tertiary text-zinc-400 transition-colors hover:bg-surface-elevated hover:text-white lg:inline-flex"
          >
            <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
          </button>
        )}

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar navegação do curso"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border-subtle bg-surface-tertiary text-zinc-400 transition-colors hover:bg-surface-elevated hover:text-white"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>

      <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-50">
        {courseName}
      </h2>

      <CourseAreaNav courseSlug={courseSlug} onNavigate={onNavigate} />
    </div>
  );
});