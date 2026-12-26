"use client";

import { getSubjectProgressStatus } from "@/features/courses/lib/subject-catalog";
import {
  inferDomainForSubject,
  pickMotifForSlug,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import useUserLessonProgress from "@/features/progress/hooks/use-user-lesson-progress";
import { computeSubjectProgressFromLessons } from "@/features/progress/lib/progress";
import { Badge, StatusDot } from "@/shared/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Progress } from "@/shared/components/ui/progress";
import { Surface } from "@/shared/components/ui/surface";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { Lesson } from "@/shared/types/course/lesson.interface";
import type { Subject } from "@/shared/types/course/subject.interface";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Compass,
  ExternalLink,
  Layers,
  Map,
  Play,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface SubjectDetailViewProps {
  subject: Subject;
  lessons: Lesson[];
  relatedSubjects: Subject[];
}

export const SubjectDetailView = ({
  subject,
  lessons,
  relatedSubjects,
}: SubjectDetailViewProps) => {
  const { progress } = useUserLessonProgress();

  const completedLessonIds = useMemo(
    () => new Set(progress.lessons),
    [progress.lessons],
  );

  const subjectProgress = useMemo(
    () => computeSubjectProgressFromLessons(lessons, completedLessonIds),
    [lessons, completedLessonIds],
  );

  const status = getSubjectProgressStatus(
    subjectProgress.completed,
    subjectProgress.total,
  );

  const firstLesson = lessons[0] ?? null;
  const nextLesson = useMemo(
    () =>
      lessons.find((lesson) => !completedLessonIds.has(lesson.id)) ??
      firstLesson,
    [lessons, completedLessonIds, firstLesson],
  );

  const isStandalone = subject.tracks.length === 0;

  const { motif, domain } = useMemo(
    () => ({
      motif: pickMotifForSlug(subject.slug),
      domain: inferDomainForSubject(
        subject.slug,
        subject.name,
        subject.category,
      ),
    }),
    [subject.slug, subject.name, subject.category],
  );

  const primaryCta = useMemo(() => {
    if (!firstLesson) {
      return null;
    }
    if (status === "completed") {
      return {
        label: "Revisar curso",
        href: routes.lesson(firstLesson.id),
        variant: "success-subtle" as const,
      };
    }
    if (status === "in_progress" && nextLesson) {
      return {
        label: `Continuar · Aula ${nextLesson.number}`,
        href: routes.lesson(nextLesson.id),
        variant: "brand-blue" as const,
      };
    }
    return {
      label: "Iniciar curso",
      href: routes.lesson(firstLesson.id),
      variant: "brand" as const,
    };
  }, [firstLesson, nextLesson, status]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumb>
        <BreadcrumbList className="text-xs text-muted-foreground sm:text-sm">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                href={routes.subjects()}
                className="transition-colors hover:text-foreground"
              >
                Disciplinas
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>

          {subject.category ? (
            <>
              <BreadcrumbSeparator>
                <ChevronRight size={14} />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    href={`${routes.subjects()}?categoria=${encodeURIComponent(subject.category)}`}
                    className="transition-colors hover:text-foreground"
                  >
                    {subject.category}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          ) : null}

          <BreadcrumbSeparator>
            <ChevronRight size={14} />
          </BreadcrumbSeparator>

          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium text-foreground">
              {subject.name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Surface
        elevation="card"
        border="subtle"
        radius="2xl"
        padding="none"
        className="overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {subject.category ? (
                  <Badge variant="default" asChild>
                    <Link
                      href={`${routes.subjects()}?categoria=${encodeURIComponent(subject.category)}`}
                    >
                      {subject.category}
                    </Link>
                  </Badge>
                ) : null}

                {isStandalone ? (
                  <Badge variant="success">Curso livre</Badge>
                ) : (
                  subject.tracks.map((track) => (
                    <Badge
                      key={`${track.course.slug}-${track.semester.id}`}
                      variant="info"
                      asChild
                    >
                      <Link
                        href={routes.myCourse(
                          track.course.slug,
                          track.semester.number,
                        )}
                      >
                        {`${track.course.alternativeName || track.course.name} · Etapa ${track.semester.number}`}
                      </Link>
                    </Badge>
                  ))
                )}

                {status === "completed" ? (
                  <StatusDot tone="success">Concluída</StatusDot>
                ) : status === "in_progress" ? (
                  <StatusDot tone="info">Em andamento</StatusDot>
                ) : null}
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                  {subject.name}
                </h1>
                {subject.description ? (
                  <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {subject.description}
                  </p>
                ) : (
                  <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                    Assista às videoaulas no seu ritmo, marque seu progresso e
                    consulte os materiais recomendados pela comunidade da UBL.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tabular-nums text-muted-foreground sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <PlayCircle className="h-4 w-4 text-foreground/75" />
                  <span>
                    {`${lessons.length} ${lessons.length === 1 ? "aula" : "aulas"}`}
                  </span>
                </span>

                {subject.lessonsDurationSeconds > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-foreground/75" />
                    <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
                  </span>
                ) : null}

                {subject.books.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-foreground/75" />
                    <span>
                      {`${subject.books.length} ${subject.books.length === 1 ? "material indicado" : "materiais indicados"}`}
                    </span>
                  </span>
                ) : null}
              </div>
            </div>

            <div className="space-y-4 border-t border-border-subtle pt-5">
              {lessons.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-muted-foreground">
                      {`${subjectProgress.completed} de ${subjectProgress.total} aulas concluídas`}
                    </span>
                    <span className="font-semibold text-foreground">
                      {`${subjectProgress.percentage}%`}
                    </span>
                  </div>
                  <Progress
                    value={subjectProgress.percentage}
                    className="h-1.5 bg-muted"
                  />
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                {primaryCta ? (
                  <Button variant={primaryCta.variant} size="default" asChild>
                    <Link href={primaryCta.href} prefetch={false}>
                      <Play className="h-4 w-4" />
                      <span>{primaryCta.label}</span>
                    </Link>
                  </Button>
                ) : null}

                <Button variant="outline" size="default" asChild>
                  <Link href={routes.subjects()}>
                    <ArrowLeft className="h-4 w-4" />
                    <span>Explorar catálogo</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="relative min-h-44 lg:col-span-4 lg:min-h-full">
            <SubjectIsometricArt
              motif={motif}
              domain={domain}
              className="h-full w-full"
            />
          </div>
        </div>
      </Surface>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="lista-de-aulas"
          className="space-y-4 lg:col-span-8"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="lista-de-aulas"
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              Conteúdo das aulas
            </h2>
            <span className="text-xs tabular-nums text-muted-foreground">
              {`${lessons.length} ${lessons.length === 1 ? "aula" : "aulas"}`}
            </span>
          </div>

          {lessons.length === 0 ? (
            <EmptyState
              icon={<PlayCircle />}
              title="Nenhuma aula cadastrada ainda"
              description="Esta disciplina ainda não possui aulas vinculadas no banco de dados."
            />
          ) : (
            <Surface
              elevation="card"
              border="subtle"
              radius="xl"
              padding="sm"
            >
              <ol className="divide-y divide-border-subtle">
                {lessons.map((lesson) => {
                  const isCompleted = completedLessonIds.has(lesson.id);
                  const isNextRecommended =
                    status === "in_progress" && nextLesson?.id === lesson.id;

                  return (
                    <li key={lesson.id}>
                      <Link
                        href={routes.lesson(lesson.id)}
                        prefetch={false}
                        className={cn(
                          "group flex items-center gap-3.5 rounded-md px-3 py-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isNextRecommended && "bg-muted",
                        )}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                          {isCompleted ? (
                            <CheckCircle2
                              aria-label="Aula concluída"
                              className="h-4 w-4 text-ubl-green"
                            />
                          ) : isNextRecommended ? (
                            <PlayCircle
                              aria-label="Próxima aula"
                              className="h-4 w-4 text-ubl-blue-text"
                            />
                          ) : (
                            <Circle
                              aria-hidden="true"
                              className="h-4 w-4 text-muted-foreground/60 transition-colors group-hover:text-foreground"
                            />
                          )}
                        </span>

                        <span className="w-7 shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                          {String(lesson.number).padStart(2, "0")}
                        </span>

                        <span
                          className={cn(
                            "min-w-0 flex-1 text-sm leading-snug transition-colors",
                            isCompleted
                              ? "text-muted-foreground group-hover:text-foreground"
                              : "font-medium text-foreground",
                          )}
                        >
                          {lesson.name}
                        </span>

                        {isNextRecommended ? (
                          <Badge variant="info" className="hidden sm:inline-flex">
                            Próxima
                          </Badge>
                        ) : null}

                        {lesson.durationSeconds !== null &&
                        lesson.durationSeconds > 0 ? (
                          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                            {formatDuration(lesson.durationSeconds)}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </Surface>
          )}
        </section>

        <aside className="space-y-4 lg:col-span-4">
          <Surface
            elevation="card"
            border="subtle"
            radius="xl"
            padding="md"
            className="space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Map className="h-4 w-4 text-ubl-blue-text" />
              <h2>Trilhas e contexto</h2>
            </div>

            {isStandalone ? (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Este é um curso livre / especialização independente das
                  trilhas universitárias fixas. Você pode estudá-lo em qualquer
                  momento da sua jornada.
                </p>
                <Button variant="secondary" size="xs" asChild>
                  <Link href={`${routes.subjects()}?trilha=standalone`}>
                    <Compass className="h-3.5 w-3.5" />
                    <span>Ver todos os cursos livres</span>
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Esta disciplina faz parte das trilhas recomendadas abaixo:
                </p>
                <div className="space-y-2">
                  {subject.tracks.map((track) => (
                    <div
                      key={`${track.course.slug}-${track.semester.id}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-muted p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {track.course.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {`Etapa ${track.semester.number}`}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button variant="secondary" size="xs" asChild>
                          <Link
                            href={routes.myCourse(
                              track.course.slug,
                              track.semester.number,
                            )}
                            prefetch={false}
                          >
                            Workspace
                          </Link>
                        </Button>
                        <Button variant="ghost" size="xs" asChild>
                          <Link
                            href={routes.curriculum(track.course.slug)}
                            prefetch={false}
                          >
                            Grade
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Surface>

          <Surface
            elevation="card"
            border="subtle"
            radius="xl"
            padding="md"
            className="space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Layers className="h-4 w-4 text-ubl-green" />
              <h2>Pré-requisitos recomendados</h2>
            </div>

            {subject.prerequisites.length === 0 ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Nenhum pré-requisito recomendado — comece direto pela primeira
                aula.
              </p>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Opcionais: você pode assistir livremente, mas revisar estes
                  cursos ajuda a construir base:
                </p>
                <div className="flex flex-wrap gap-2">
                  {subject.prerequisites.map((prereq) => (
                    <Button
                      key={prereq.id}
                      variant="secondary"
                      size="xs"
                      asChild
                    >
                      <Link href={routes.subject(prereq.slug)} prefetch={false}>
                        <span>{prereq.name}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </Surface>

          <Surface
            elevation="card"
            border="subtle"
            radius="xl"
            padding="md"
            className="space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <BookOpen className="h-4 w-4 text-foreground/80" />
              <h2>Livros e referências</h2>
            </div>

            {subject.books.length === 0 ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Nenhum livro ou material complementar vinculado a esta
                disciplina.
              </p>
            ) : (
              <ul className="space-y-2">
                {subject.books.map((book) => (
                  <li key={book.id}>
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="line-clamp-2">{book.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Surface>
        </aside>
      </div>

      {relatedSubjects.length > 0 ? (
        <section aria-labelledby="continue-explorando" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="continue-explorando"
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              Continue explorando
            </h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href={routes.subjects()}>
                <span>Ver todo o catálogo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedSubjects.map((related) => {
              const relatedMotif = pickMotifForSlug(related.slug);
              const relatedDomain = inferDomainForSubject(
                related.slug,
                related.name,
                related.category,
              );

              return (
                <Link
                  key={related.id}
                  href={routes.subject(related.slug)}
                  prefetch={false}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-card transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative h-24 w-full shrink-0">
                    <SubjectIsometricArt
                      motif={relatedMotif}
                      domain={relatedDomain}
                      className="h-full w-full"
                    />
                    {related.category ? (
                      <span className="absolute top-2 left-2 max-w-[85%] truncate rounded-md bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
                        {related.category}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-ubl-blue-text">
                      {related.name}
                    </h3>
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums text-muted-foreground">
                      <span>{`${related.lessons} aulas`}</span>
                      {related.lessonsDurationSeconds > 0 ? (
                        <span>
                          {formatDuration(related.lessonsDurationSeconds)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default SubjectDetailView;
