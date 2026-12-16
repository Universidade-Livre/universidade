"use client";

import { Checkbox } from "@/shared/components/ui/checkbox";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Play } from "lucide-react";
import { memo, useEffect, useRef } from "react";

interface SubjectProgressSidebarItemProps {
  lesson: Lesson;
  isSelected: boolean;
  isCompleted: boolean;
  isToggleDisabled?: boolean;
  onSelect: (lesson: Lesson) => void;
  onToggleUserLessonProgress: (lessonId: string) => void;
}

export const SubjectProgressSidebarItem = memo(({
  lesson,
  isSelected,
  isCompleted,
  isToggleDisabled = false,
  onSelect,
  onToggleUserLessonProgress,
}: SubjectProgressSidebarItemProps) => {
  const itemRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (isSelected && itemRef.current) {
      itemRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [isSelected]);

  const paddedNumber = String(lesson.number).padStart(2, "0");

  return (
    <li ref={itemRef}>
      <div
        className={cn(
          "group flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-zinc-300/50",
          isSelected
            ? "border-blue-400/70 bg-blue-500/15 text-zinc-50 hover:border-blue-300/80 hover:bg-blue-500/20"
            : isCompleted
              ? "border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80"
              : "border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800",
        )}
      >
        <Checkbox
          checked={isCompleted}
          disabled={isToggleDisabled}
          aria-label={`Marcar aula ${lesson.number} como concluída`}
          onCheckedChange={() => onToggleUserLessonProgress(lesson.id)}
          className="
            mt-0.5
            shrink-0
            data-[state=checked]:border-ubl-green
            data-[state=checked]:bg-ubl-green
            data-[state=checked]:text-white
            dark:data-[state=checked]:bg-ubl-green
          "
        />
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onSelect(lesson)}
          className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-1 text-left focus-visible:outline-none"
        >
          <div className="flex w-full items-start gap-2">
            <span
              className={cn(
                "mt-0.5 shrink-0 text-[11px] font-medium tabular-nums",
                isSelected ? "text-blue-300" : "text-zinc-400",
              )}
            >
              {paddedNumber}
            </span>
            <span
              className={cn(
                "line-clamp-2 flex-1 text-[13px] font-medium leading-snug",
                isSelected
                  ? "text-white"
                  : isCompleted
                    ? "text-zinc-300"
                    : "text-zinc-100",
              )}
            >
              {lesson.name}
            </span>
          </div>

          <div className="flex items-center gap-2 pl-6 text-[11px] text-zinc-400">
            {isSelected ? (
              <span className="inline-flex items-center gap-1 font-medium text-blue-300">
                <Play className="h-2.5 w-2.5 fill-current" />
                <span>Assistindo</span>
              </span>
            ) : null}
            {lesson.durationSeconds ? (
              <span className="tabular-nums">
                {formatDuration(lesson.durationSeconds)}
              </span>
            ) : null}
          </div>
        </button>
      </div>
    </li>
  );
});

export default SubjectProgressSidebarItem;
