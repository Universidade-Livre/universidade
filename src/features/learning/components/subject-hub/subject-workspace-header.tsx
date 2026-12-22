"use client";

import QuickStudySearch, {
  StudySearchItem,
} from "@/features/learning/components/search/quick-study-search";
import { getSubjectResourceBundle } from "@/features/learning/lib/subject-resources";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  FlaskConical,
  HelpCircle,
  ListChecks,
  MessagesSquare,
  Play,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

interface SubjectWorkspaceHeaderProps {
  subject: Subject;
  lessons: Lesson[];
}

export const SubjectWorkspaceHeader = ({
  subject,
  lessons,
}: SubjectWorkspaceHeaderProps) => {
  const pathname = usePathname();
  const { progress } = useUserLessonProgress();

  const bundle = useMemo(() => getSubjectResourceBundle(subject), [subject]);

  const orderedLessons = useMemo(
    () => [...lessons].sort((a, b) => a.number - b.number),
    [lessons],
  );

  const completedSet = useMemo(
    () => new Set(progress.lessons),
    [progress.lessons],
  );

  const completedCount = useMemo(
    () => orderedLessons.filter((l) => completedSet.has(l.id)).length,
    [completedSet, orderedLessons],
  );

  const percentage =
    orderedLessons.length > 0
      ? Math.round((completedCount / orderedLessons.length) * 100)
      : 0;

  const nextLesson = useMemo(
    () =>
      orderedLessons.find((l) => !completedSet.has(l.id)) ??
      orderedLessons[0] ??
      null,
    [completedSet, orderedLessons],
  );

  const primaryTrack = subject.tracks[0];
  const backHref = primaryTrack
    ? routes.myCourse(primaryTrack.course.slug, primaryTrack.semester.number)
    : routes.myCourse();
  const backLabel = primaryTrack
    ? `${primaryTrack.course.name} · Etapa ${primaryTrack.semester.number}`
    : "Portal de estudos";

  const searchItems = useMemo<StudySearchItem[]>(() => {
    const list: StudySearchItem[] = orderedLessons.map((lesson) => ({
      id: `lesson-${lesson.id}`,
      title: `${String(lesson.number).padStart(2, "0")}. ${lesson.name}`,
      subtitle: lesson.durationSeconds
        ? `${formatDuration(lesson.durationSeconds)} · Aula da disciplina`
        : "Aula da disciplina",
      kind: "lesson",
      href: routes.lesson(lesson.id),
    }));

    for (const doc of bundle.documents) {
      list.push({
        id: `doc-${doc.id}`,
        title: doc.title,
        subtitle: `${doc.readingTimeMinutes} min · ${doc.formatLabel}`,
        kind: "document",
        href: routes.subjectReadings(subject.slug),
      });
    }

    for (const lab of bundle.labs) {
      list.push({
        id: `lab-${lab.id}`,
        title: lab.title,
        subtitle: `${lab.durationMinutes} min · ${lab.environment}`,
        kind: "lab",
        href: routes.subjectLabs(subject.slug),
      });
    }

    for (const book of bundle.curatedBooks) {
      list.push({
        id: `book-${book.id}`,
        title: book.title,
        subtitle: book.authors,
        kind: "book",
        href: routes.subjectBooks(subject.slug),
      });
    }

    return list;
  }, [bundle, orderedLessons, subject.slug]);

  const baseHref = routes.subject(subject.slug);
  const navLinks = [
    {
      href: baseHref,
      label: "Plano de aulas",
      count: orderedLessons.length,
      icon: ListChecks,
      exact: true,
    },
    {
      href: routes.subjectReadings(subject.slug),
      label: "Leituras",
      count: bundle.documents.length,
      icon: FileText,
      exact: false,
    },
    {
      href: routes.subjectLabs(subject.slug),
      label: "Laboratórios",
      count: bundle.labs.length,
      icon: FlaskConical,
      exact: false,
    },
    {
      href: routes.subjectQuestions(subject.slug),
      label: "Questões",
      count: bundle.questions.length,
      icon: HelpCircle,
      exact: false,
    },
    {
      href: routes.subjectBooks(subject.slug),
      label: "Bibliografia",
      count: bundle.curatedBooks.length,
      icon: BookOpen,
      exact: false,
    },
    {
      href: routes.subjectCommunity(subject.slug),
      label: "Fórum",
      count: bundle.discussions.length,
      icon: MessagesSquare,
      exact: false,
    },
  ] as const;

  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/85">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 pt-7 pb-0 sm:px-8 sm:pt-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>

          <QuickStudySearch
            items={searchItems}
            placeholder="Buscar nesta disciplina"
          />
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5">
            {subject.tracks.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {subject.tracks.map((track) => (
                  <Link
                    key={`${track.course.slug}-${track.semester.id}`}
                    href={routes.myCourse(
                      track.course.slug,
                      track.semester.number,
                    )}
                    prefetch={false}
                    className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
                  >
                    {`${track.course.alternativeName || track.course.name} · Etapa ${track.semester.number}`}
                  </Link>
                ))}
              </div>
            )}

            <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              {subject.name}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
              {bundle.summaryDescription}
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-zinc-800/90 bg-zinc-900/50 p-4 sm:min-w-72">
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="text-zinc-400">
                {`${completedCount}/${orderedLessons.length} aulas`}
                {subject.lessonsDurationSeconds > 0 && (
                  <span className="ml-2 inline-flex items-center gap-1 text-zinc-500">
                    <Clock className="h-3 w-3" />
                    <span>
                      {formatDuration(subject.lessonsDurationSeconds)}
                    </span>
                  </span>
                )}
              </span>
              <span className="font-mono font-semibold text-zinc-100">
                {`${percentage}%`}
              </span>
            </div>

            <Progress value={percentage} className="h-1.5 bg-zinc-800" />

            {nextLesson && (
              <Button
                asChild
                size="sm"
                className="h-8 w-full bg-zinc-100 font-medium text-zinc-950 hover:bg-white"
              >
                <Link
                  href={routes.lesson(nextLesson.id)}
                  prefetch={false}
                  className="inline-flex items-center justify-center gap-1.5"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>
                    {completedCount > 0
                      ? `Continuar aula ${String(nextLesson.number).padStart(2, "0")}`
                      : "Iniciar primeira aula"}
                  </span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        <nav
          aria-label="Seções da disciplina"
          className="-mb-px flex items-center gap-1 overflow-x-auto pt-1"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors sm:text-sm",
                  isActive
                    ? "border-ubl-green text-zinc-50"
                    : "border-transparent text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] text-zinc-400">
                  {item.count}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default SubjectWorkspaceHeader;
