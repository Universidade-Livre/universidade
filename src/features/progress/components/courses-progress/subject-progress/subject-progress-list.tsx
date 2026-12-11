"use client";

import SubjectProgressCard from "@/features/progress/components/courses-progress/subject-progress/subject-progress-card";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { cn } from "@/shared/lib/utils";
import { Subject } from "@/shared/types/course/subject.interface";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

interface SubjectProgressListProps {
  subjects: Subject[];
}

type StatusFilter = "all" | "in_progress" | "pending" | "completed";

export const SubjectProgressList = ({ subjects }: SubjectProgressListProps) => {
  const { getSubjectLessonProgress } = useUserSubjectLessonProgress();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const orderedSubjects = useMemo(
    () => [...subjects].sort((a, b) => a.number - b.number),
    [subjects],
  );

  const filteredSubjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return orderedSubjects.filter((subject) => {
      const progress = getSubjectLessonProgress(subject.id, subject.lessons);

      if (statusFilter === "completed" && progress.percentage !== 100) {
        return false;
      }
      if (
        statusFilter === "in_progress" &&
        (progress.percentage === 0 || progress.percentage === 100)
      ) {
        return false;
      }
      if (statusFilter === "pending" && progress.percentage === 100) {
        return false;
      }

      if (!normalized) {
        return true;
      }

      return subject.name.toLowerCase().includes(normalized);
    });
  }, [orderedSubjects, query, statusFilter, getSubjectLessonProgress]);

  const filterButtons: Array<{ id: StatusFilter; label: string }> = [
    { id: "all", label: "Todas" },
    { id: "in_progress", label: "Em andamento" },
    { id: "pending", label: "Pendentes" },
    { id: "completed", label: "Concluídas" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filtrar disciplinas desta etapa..."
            aria-label="Filtrar disciplinas desta etapa"
            className="h-9 w-full rounded-lg border border-zinc-800 bg-card pl-9 pr-8 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400/60 focus:outline-none focus:ring-1 focus:ring-blue-400/40"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpar busca de disciplinas"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={statusFilter === item.id}
              onClick={() => setStatusFilter(item.id)}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                statusFilter === item.id
                  ? "border-blue-400/60 bg-blue-500/15 text-zinc-50"
                  : "border-zinc-800 bg-card text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filteredSubjects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-card px-6 py-10 text-center">
          <p className="text-sm font-medium text-zinc-200">
            Nenhuma disciplina corresponde aos filtros selecionados.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
            }}
            className="mt-2 cursor-pointer text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            Mostrar todas as disciplinas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredSubjects.map((subject) => (
            <SubjectProgressCard
              key={subject.id}
              subject={subject}
              subjectProgress={getSubjectLessonProgress(
                subject.id,
                subject.lessons,
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SubjectProgressList;
