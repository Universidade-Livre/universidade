"use client";

import {
  getLessonFormatDescriptor,
  getSubjectResourceBundle,
} from "@/features/learning/lib/subject-resources";
import {
  toggleLessonBookmark,
  useLearningActivity,
} from "@/features/learning/stores/learning-activity-store";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { Input } from "@/shared/components/ui/input";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import {
  Bookmark,
  BookOpen,
  Check,
  FileText,
  FlaskConical,
  HelpCircle,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type LessonListFilter = "all" | "pending" | "completed" | "bookmarked";

interface SubjectStudyHubProps {
  subject: Subject;
  lessons: Lesson[];
}

export const SubjectStudyHub = ({ subject, lessons }: SubjectStudyHubProps) => {
  const { progress } = useUserLessonProgress();
  const { bookmarkedLessonIds } = useLearningActivity();

  const [filter, setFilter] = useState<LessonListFilter>("all");
  const [query, setQuery] = useState("");

  const bundle = useMemo(() => getSubjectResourceBundle(subject), [subject]);

  const orderedLessons = useMemo(
    () => [...lessons].sort((a, b) => a.number - b.number),
    [lessons],
  );

  const completedSet = useMemo(
    () => new Set(progress.lessons),
    [progress.lessons],
  );
  const bookmarkedSet = useMemo(
    () => new Set(bookmarkedLessonIds),
    [bookmarkedLessonIds],
  );

  const filteredLessons = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orderedLessons.filter((lesson) => {
      if (filter === "completed" && !completedSet.has(lesson.id)) {
        return false;
      }
      if (filter === "pending" && completedSet.has(lesson.id)) {
        return false;
      }
      if (filter === "bookmarked" && !bookmarkedSet.has(lesson.id)) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return (
        lesson.name.toLowerCase().includes(needle) ||
        String(lesson.number).includes(needle)
      );
    });
  }, [bookmarkedSet, completedSet, filter, orderedLessons, query]);

  const filterButtons: ReadonlyArray<{
    id: LessonListFilter;
    label: string;
  }> = [
    { id: "all", label: "Todas" },
    { id: "pending", label: "Pendentes" },
    { id: "completed", label: "Concluídas" },
    { id: "bookmarked", label: "Salvas" },
  ];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <section aria-labelledby="plano-aulas" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {filterButtons.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={cn(
                  "cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  filter === btn.id
                    ? "border-zinc-700 bg-zinc-800 text-zinc-50"
                    : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-zinc-200",
                )}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {orderedLessons.length > 6 && (
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar aulas..."
                className="h-8 border-zinc-800 bg-zinc-900/60 pl-8 text-xs text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
          )}
        </div>

        {filteredLessons.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-8 text-center text-sm text-zinc-400">
            Nenhuma aula corresponde ao filtro selecionado.
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/80 overflow-hidden rounded-xl border border-zinc-800/90 bg-zinc-900/40">
            {filteredLessons.map((lesson) => {
              const isCompleted = completedSet.has(lesson.id);
              const isBookmarked = bookmarkedSet.has(lesson.id);
              const descriptor = getLessonFormatDescriptor(
                bundle,
                lesson.number,
                orderedLessons.length,
              );

              return (
                <div
                  key={lesson.id}
                  className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-zinc-900/80 sm:px-5"
                >
                  <Link
                    href={routes.lesson(lesson.id)}
                    prefetch={false}
                    className="flex min-w-0 flex-1 items-center gap-3.5"
                  >
                    <span
                      className={cn(
                        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-medium transition-colors",
                        isCompleted
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-zinc-800 bg-zinc-950 text-zinc-400 group-hover:border-zinc-700 group-hover:text-zinc-200",
                      )}
                    >
                      {isCompleted ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        String(lesson.number).padStart(2, "0")
                      )}
                    </span>

                    <div className="min-w-0 space-y-0.5">
                      <h3 className="truncate text-sm font-medium text-zinc-100 group-hover:text-white">
                        {lesson.name}
                      </h3>
                      <p className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500">
                        {lesson.durationSeconds ? (
                          <span className="tabular-nums">
                            {formatDuration(lesson.durationSeconds)}
                          </span>
                        ) : (
                          <span>Aula</span>
                        )}
                        {descriptor.tags.map((tag) => (
                          <span key={tag} className="inline-flex gap-2">
                            <span>·</span>
                            <span>{tag}</span>
                          </span>
                        ))}
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleLessonBookmark(lesson.id)}
                    aria-label={
                      isBookmarked ? "Remover dos salvos" : "Salvar aula"
                    }
                    aria-pressed={isBookmarked}
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors",
                      isBookmarked
                        ? "text-zinc-100"
                        : "text-zinc-600 hover:bg-zinc-800 hover:text-zinc-300",
                    )}
                  >
                    <Bookmark
                      className={cn("h-4 w-4", isBookmarked && "fill-current")}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <aside className="space-y-4">
        <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 space-y-3">
          <h2 className="text-xs font-semibold text-zinc-200">
            Materiais complementares
          </h2>
          <p className="text-xs leading-relaxed text-zinc-400">
            Estude além das videoaulas acessando as áreas dedicadas desta disciplina:
          </p>
          <div className="space-y-1.5 text-xs">
            <Link
              href={routes.subjectReadings(subject.slug)}
              prefetch={false}
              className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-zinc-400" />
                <span>Leituras técnicas</span>
              </span>
              <span className="font-mono text-zinc-500">
                {bundle.documents.length}
              </span>
            </Link>

            <Link
              href={routes.subjectLabs(subject.slug)}
              prefetch={false}
              className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <FlaskConical className="h-3.5 w-3.5 text-zinc-400" />
                <span>Laboratórios práticos</span>
              </span>
              <span className="font-mono text-zinc-500">
                {bundle.labs.length}
              </span>
            </Link>

            <Link
              href={routes.subjectQuestions(subject.slug)}
              prefetch={false}
              className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <HelpCircle className="h-3.5 w-3.5 text-zinc-400" />
                <span>Questões de fixação</span>
              </span>
              <span className="font-mono text-zinc-500">
                {bundle.questions.length}
              </span>
            </Link>

            <Link
              href={routes.subjectBooks(subject.slug)}
              prefetch={false}
              className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
                <span>Bibliografia comentada</span>
              </span>
              <span className="font-mono text-zinc-500">
                {bundle.curatedBooks.length}
              </span>
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 space-y-2.5">
          <h2 className="text-xs font-semibold text-zinc-200">
            Pré-requisitos recomendados
          </h2>
          {subject.prerequisites.length === 0 ? (
            <p className="text-xs leading-relaxed text-zinc-400">
              Disciplina introdutória aberta — nenhum pré-requisito exigido.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {subject.prerequisites.map((prereq) => (
                <Link
                  key={prereq.id}
                  href={routes.subject(prereq.slug)}
                  prefetch={false}
                  className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
                >
                  {prereq.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

export default SubjectStudyHub;
