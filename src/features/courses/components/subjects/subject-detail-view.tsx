import { SubjectDetailHeroProgress } from "@/features/courses/components/subjects/detail/subject-detail-hero-progress";
import { SubjectDetailLessonsList } from "@/features/courses/components/subjects/detail/subject-detail-lessons-list";
import { SubjectDetailRelated } from "@/features/courses/components/subjects/detail/subject-detail-related";
import { SubjectDetailSidebar } from "@/features/courses/components/subjects/detail/subject-detail-sidebar";
import { SubjectDetailStatusDot } from "@/features/courses/components/subjects/detail/subject-detail-status-dot";
import {
  getSubjectArtwork,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import { Badge } from "@/shared/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb";
import { Surface } from "@/shared/components/ui/surface";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import type { Lesson } from "@/shared/types/course/lesson.interface";
import type { Subject } from "@/shared/types/course/subject.interface";
import { BookOpen, ChevronRight, Clock, PlayCircle } from "lucide-react";
import Link from "next/link";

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
  const isStandalone = subject.tracks.length === 0;
  const { motif, domain } = getSubjectArtwork(subject);
  const lessonIds = lessons.map((lesson) => lesson.id);
  const lessonSummaries = lessons.map((lesson) => ({
    id: lesson.id,
    number: lesson.number,
  }));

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
                Cursos
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>

          {Boolean(subject.category) && (
            <>
              <BreadcrumbSeparator>
                <ChevronRight size={14} />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    href={`${routes.subjects()}?categoria=${encodeURIComponent(subject.category!)}`}
                    className="transition-colors hover:text-foreground"
                  >
                    {subject.category}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}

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
                {Boolean(subject.category) && (
                  <Badge variant="default" asChild>
                    <Link
                      href={`${routes.subjects()}?categoria=${encodeURIComponent(subject.category!)}`}
                    >
                      {subject.category}
                    </Link>
                  </Badge>
                )}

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

                <SubjectDetailStatusDot lessonIds={lessonIds} />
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

                {subject.lessonsDurationSeconds > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-foreground/75" />
                    <span>{formatDuration(subject.lessonsDurationSeconds)}</span>
                  </span>
                )}

                {subject.books.length > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-foreground/75" />
                    <span>
                      {`${subject.books.length} ${subject.books.length === 1 ? "material indicado" : "materiais indicados"}`}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <SubjectDetailHeroProgress lessons={lessonSummaries} />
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
        <SubjectDetailLessonsList lessons={lessons} />
        <SubjectDetailSidebar subject={subject} />
      </div>

      <SubjectDetailRelated relatedSubjects={relatedSubjects} />
    </div>
  );
};

export default SubjectDetailView;
