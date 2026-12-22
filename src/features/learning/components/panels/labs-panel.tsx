"use client";

import {
  toggleLabCompleted,
  toggleLabTaskCompleted,
  useLearningActivity,
} from "@/features/learning/stores/learning-activity-store";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { SubjectLab } from "@/shared/types/learning/learning-resources.interface";
import {
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  FlaskConical,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface LabEntry {
  lab: SubjectLab;
  subjectName?: string;
  subjectSlug?: string;
}

interface LabsPanelProps {
  entries: LabEntry[];
}

export const LabsPanel = ({ entries }: LabsPanelProps) => {
  const { completedLabIds, completedLabTaskIds } = useLearningActivity();
  const [selectedLabId, setSelectedLabId] = useState<string>(
    entries[0]?.lab.id ?? "",
  );
  const [copiedLabId, setCopiedLabId] = useState<string | null>(null);

  const completedLabs = new Set(completedLabIds);
  const completedTasks = new Set(completedLabTaskIds);

  const handleCopyCode = async (labId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedLabId(labId);
      window.setTimeout(() => {
        setCopiedLabId((current) => (current === labId ? null : current));
      }, 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-10 text-center">
        <FlaskConical className="mx-auto mb-2.5 h-5 w-5 text-zinc-500" />
        <p className="text-sm font-medium text-zinc-200">
          Nenhum laboratório prático disponível neste filtro
        </p>
      </div>
    );
  }

  const activeEntry =
    entries.find((e) => e.lab.id === selectedLabId) ?? entries[0]!;
  const { lab, subjectName, subjectSlug } = activeEntry;
  const isDone = completedLabs.has(lab.id);
  const doneTasksCount = lab.tasks.filter((t) =>
    completedTasks.has(t.id),
  ).length;
  const hasMultiple = entries.length > 1;

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6",
        hasMultiple && "lg:grid-cols-[270px_minmax(0,1fr)]",
      )}
    >
      {hasMultiple && (
        <aside className="space-y-2">
          <p className="px-1 text-xs font-medium text-zinc-400">
            {`Laboratórios (${entries.length})`}
          </p>
          <div className="max-h-[34rem] space-y-1.5 overflow-y-auto pr-1">
            {entries.map((entry) => {
              const active = entry.lab.id === lab.id;
              const done = completedLabs.has(entry.lab.id);
              return (
                <button
                  key={entry.lab.id}
                  type="button"
                  onClick={() => setSelectedLabId(entry.lab.id)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1 rounded-xl border px-3.5 py-3 text-left transition-colors",
                    active
                      ? "border-zinc-700 bg-zinc-900 text-zinc-50"
                      : "border-zinc-800/80 bg-zinc-950/60 text-zinc-400 hover:border-zinc-800 hover:bg-zinc-900/50 hover:text-zinc-200",
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                    <span className="truncate">
                      {entry.subjectName ?? entry.lab.difficulty}
                    </span>
                    {done && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    )}
                  </div>
                  <span className="line-clamp-2 text-xs font-medium leading-snug text-zinc-100">
                    {entry.lab.title}
                  </span>
                  <span className="text-[11px] tabular-nums text-zinc-500">
                    {`${entry.lab.difficulty} · ${entry.lab.durationMinutes} min`}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      <article className="rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-6 sm:p-7">
        <header className="flex flex-col gap-4 border-b border-zinc-800/80 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-medium text-zinc-200">
                {`Nível ${lab.difficulty}`}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-zinc-300">
                <Terminal className="h-3 w-3 text-zinc-500" />
                <span>{lab.environment}</span>
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock3 className="h-3.5 w-3.5 text-zinc-500" />
                <span>{`${lab.durationMinutes} min`}</span>
              </span>
              {subjectName && subjectSlug && (
                <Link
                  href={routes.subject(subjectSlug)}
                  prefetch={false}
                  className="font-medium text-zinc-300 underline-offset-4 hover:text-white hover:underline"
                >
                  {subjectName}
                </Link>
              )}
            </div>

            <h2 className="text-xl font-semibold tracking-tight text-zinc-50 sm:text-2xl">
              {lab.title}
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-zinc-400">
              {lab.summary}
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => toggleLabCompleted(lab.id)}
            className={cn(
              "shrink-0 cursor-pointer gap-1.5",
              isDone
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white",
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isDone ? "Lab concluído" : "Concluir laboratório"}</span>
          </Button>
        </header>

        <div className="mt-6 space-y-6">
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4">
            <p className="text-xs font-semibold text-zinc-200">
              Objetivo técnico
            </p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-300">
              {lab.objective}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-200">
                Etapas de implementação e verificação
              </span>
              <span className="font-mono text-zinc-400">
                {`${doneTasksCount}/${lab.tasks.length} concluídas`}
              </span>
            </div>

            <ul className="space-y-2">
              {lab.tasks.map((task) => {
                const checked = completedTasks.has(task.id);
                return (
                  <li
                    key={task.id}
                    className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-3.5"
                  >
                    <label className="flex cursor-pointer items-start gap-3">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleLabTaskCompleted(task.id)}
                        className="mt-0.5"
                      />
                      <div className="space-y-1">
                        <span
                          className={cn(
                            "block text-sm leading-relaxed",
                            checked
                              ? "text-zinc-500 line-through"
                              : "text-zinc-200",
                          )}
                        >
                          {task.instruction}
                        </span>
                        {task.hint && (
                          <span className="block text-xs text-zinc-400">
                            {`Dica: ${task.hint}`}
                          </span>
                        )}
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-800/90 px-4 py-2.5">
              <span className="font-mono text-xs text-zinc-400">
                Código base (starter)
              </span>
              <button
                type="button"
                onClick={() => void handleCopyCode(lab.id, lab.starterCode)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                {copiedLabId === lab.id ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200 sm:text-[13px]">
              <code>{lab.starterCode}</code>
            </pre>
          </div>

          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 px-4 py-3 text-xs text-zinc-300 sm:text-sm">
            <span className="font-semibold text-zinc-100">
              Critério de entrega:{" "}
            </span>
            <span>{lab.deliverable}</span>
          </div>
        </div>
      </article>
    </div>
  );
};

export default LabsPanel;
