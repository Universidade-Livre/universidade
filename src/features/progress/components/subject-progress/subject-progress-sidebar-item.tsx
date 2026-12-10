import { Checkbox } from "@/shared/components/ui/checkbox";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";

interface SubjectProgressSidebarItemProps {
  lesson: Lesson;
  isSelected: boolean;
  isCompleted: boolean;
  isToggleDisabled?: boolean;
  onSelect: (lesson: Lesson) => void;
  onToggleUserLessonProgress: (lessonId: string) => void;
}

export const SubjectProgressSidebarItem = ({
  lesson,
  isSelected,
  isCompleted,
  isToggleDisabled = false,
  onSelect,
  onToggleUserLessonProgress,
}: SubjectProgressSidebarItemProps) => {
  return (
    <li>
      <div
        className={cn(
          "w-full flex items-start gap-3 rounded-md border border-zinc-700/80 bg-zinc-900 px-3 py-2 shadow-sm shadow-black/20 transition-colors duration-150 hover:border-zinc-500 hover:bg-zinc-800 focus-within:ring-2 focus-within:ring-zinc-300/50",
          isSelected && "border-blue-400/70 bg-blue-500/15 text-zinc-50 hover:border-blue-300/80 hover:bg-blue-500/20",
        )}
      >
        <Checkbox
          checked={isCompleted}
          disabled={isToggleDisabled}
          onCheckedChange={() => onToggleUserLessonProgress(lesson.id)}
          className="
            mt-0.5
            data-[state=checked]:text-white
            data-[state=checked]:bg-ubl-green
            dark:data-[state=checked]:bg-ubl-green
            data-[state=checked]:border-ubl-green
          "
        />
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onSelect(lesson)}
          className="flex flex-1 flex-col items-start gap-0.5 text-left cursor-pointer focus-visible:outline-none"
        >
          <span className="text-sm font-medium leading-tight text-zinc-100">
            {lesson.name}
          </span>
          {lesson.durationSeconds && (
            <span className="text-xs text-zinc-300">
              {formatDuration(lesson.durationSeconds)}
            </span>
          )}
        </button>
      </div>
    </li>
  );
};

export default SubjectProgressSidebarItem;
