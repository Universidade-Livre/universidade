"use client";

import { routes } from "@/shared/lib/routes";
import { GitBranch, LogIn } from "lucide-react";
import Link from "next/link";
import { memo } from "react";

interface SidebarFooterProps {
  courseSlug: string;
  showLoginPrompt: boolean;
  onNavigate?: () => void;
}

export const SidebarFooter = memo(function SidebarFooter({
  courseSlug,
  showLoginPrompt,
  onNavigate,
}: SidebarFooterProps) {
  return (
    <div className="shrink-0 space-y-2 border-t border-sidebar-border p-3">
      <Link
        href={routes.curriculum(courseSlug)}
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
      >
        <GitBranch aria-hidden="true" className="h-3.5 w-3.5 text-ubl-green" />
        <span>Grafo de pré-requisitos</span>
      </Link>

      {showLoginPrompt && (
        <Link
          href={routes.login()}
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-lg bg-ubl-blue-surface px-3 py-2 text-xs font-medium text-ubl-blue-text transition-colors hover:bg-secondary"
        >
          <span className="truncate">Entrar para sincronizar</span>
          <LogIn
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-ubl-blue-text"
          />
        </Link>
      )}
    </div>
  );
});