import CourseDossierCard from "@/features/courses/components/catalog/course-dossier-card";
import { CourseDossierHeader } from "@/features/courses/components/catalog/dossier/course-dossier-header";
import CoursesGuestFooter from "@/features/courses/components/catalog/courses-guest-footer";
import {
  summarizeCourse,
  summarizeSemester,
} from "@/features/courses/lib/catalog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { routes } from "@/shared/lib/routes";
import { Course } from "@/shared/types/course/course.interface";
import { ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";

interface CoursesOverviewProps {
  courses: Course[];
  headingLevel?: "h1" | "h2";
  singleCourseMode?: boolean;
}

export const CoursesOverview = ({
  courses,
  headingLevel = "h1",
  singleCourseMode = false,
}: CoursesOverviewProps) => {
  const summaries = courses.map(summarizeCourse);
  const HeadingTag = headingLevel;

  return (
    <div
      className={
        headingLevel === "h2"
          ? "mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 pt-2 pb-12 sm:px-8 sm:pt-4 sm:pb-14 lg:px-10"
          : "mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-12 lg:px-10"
      }
    >
      {summaries.length === 0 ? (
        <EmptyState
          icon={<BookOpen />}
          title="Nenhum curso encontrado no banco de dados"
          description="Execute pnpm setup para aplicar o contrato e popular os currículos iniciais."
        />
      ) : (
        <section aria-labelledby="trilhas-disponiveis" className="space-y-8">
          <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <HeadingTag
                id="trilhas-disponiveis"
                className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                Trilhas de formação
              </HeadingTag>
              <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
                Escolha um curso ou estude qualquer disciplina livremente — as trilhas e pré-requisitos são recomendações para guiar sua jornada autodidata.
              </p>
            </div>

            {singleCourseMode ? (
              <Link
                href={routes.curriculum()}
                className="inline-flex items-center gap-2 self-start rounded-lg bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary md:self-auto"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Ver todos os cursos</span>
              </Link>
            ) : (
              summaries.length > 1 && (
                <nav
                  aria-label="Atalhos para cursos"
                  className="flex flex-wrap items-center gap-2"
                >
                  {summaries.map(({ course }) => (
                    <a
                      key={course.id}
                      href={`#curso-${course.slug}`}
                      className="rounded-lg bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                    >
                      {course.alternativeName || course.name}
                    </a>
                  ))}
                </nav>
              )
            )}
          </div>

          <div className="flex flex-col gap-10">
            {summaries.map((summary) => (
              <CourseDossierCard
                key={summary.course.id}
                courseSlug={summary.course.slug}
                courseName={summary.course.name}
                header={
                  <CourseDossierHeader
                    summary={summary}
                    singleCourseMode={singleCourseMode}
                  />
                }
                semesterSummaries={summary.course.semesters.map(summarizeSemester)}
                singleCourseMode={singleCourseMode}
              />
            ))}
          </div>
        </section>
      )}

      <CoursesGuestFooter />
    </div>
  );
};

export default CoursesOverview;
