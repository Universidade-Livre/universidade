"use client";

import { routes } from "@/shared/lib/routes";
import { CheckCircle2, ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { memo, useCallback, useId, useState } from "react";
import type { SemesterEntry } from "./course-workspace-sidebar.types";
import { SubjectNavItem } from "./subject-nav-item";

interface SemesterAccordionItemProps {
  courseSlug: string;
  entry: SemesterEntry;
  defaultExpanded: boolean;
  onNavigate?: () => void;
}

export const SemesterAccordionItem = memo(function SemesterAccordionItem({
  courseSlug,
  entry,
  defaultExpanded,
  onNavigate,
}: SemesterAccordionItemProps) {
  const { semester, metrics, subjects } = entry;
  const semesterNumber = semester.number;
  const isComplete =
    metrics.totalLessons > 0 &&
    metrics.completedLessons >= metrics.totalLessons;

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const panelId = useId();

  const handleToggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  return (
    <li className="rounded-lg">
      <div className="flex items-center gap-1 rounded-lg px-1.5 py-1 transition-colors hover:bg-card">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={isExpanded ? panelId : undefined}
          aria-label={
            isExpanded
              ? `Recolher Etapa ${semesterNumber}`
              : `Expandir Etapa ${semesterNumber}`
          }
          onClick={handleToggle}
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          {isExpanded ? (
            <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          )}
        </button>

        <Link
          href={routes.myCourse(courseSlug, semesterNumber)}
          prefetch={false}
          onClick={onNavigate}
          className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1 pr-1.5 text-left"
        >
          <span className="truncate text-xs font-medium text-foreground/90">
            {`Etapa ${semesterNumber}`}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums text-muted-foreground">
            {isComplete ? (
              <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 text-ubl-green"
              />
            ) : (
              <span>{`${metrics.completedSubjects}/${metrics.totalSubjects}`}</span>
            )}
          </span>
        </Link>
      </div>

      {isExpanded && (
        <ul id={panelId} className="mt-0.5 space-y-0.5 pl-3">
          {subjects.map(({ subject, completed, total }) => (
            <SubjectNavItem
              key={subject.id}
              slug={subject.slug}
              name={subject.name}
              completed={completed}
              total={total}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
});
