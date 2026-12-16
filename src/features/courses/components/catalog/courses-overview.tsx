import CourseDossierCard from "@/features/courses/components/catalog/course-dossier-card";
import CoursesGuestFooter from "@/features/courses/components/catalog/courses-guest-footer";
import { summarizeCourse } from "@/features/courses/lib/catalog";
import { routes } from "@/shared/lib/routes";
import { Course } from "@/shared/types/course/course.interface";
import { ArrowLeft } from "lucide-react";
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
  const EmptyHeadingTag = headingLevel;

  return (
    <div
      className={
        headingLevel === "h2"
          ? "mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 pt-2 pb-12 sm:px-8 sm:pt-4 sm:pb-14 lg:px-10"
          : "mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-12 lg:px-10"
      }
    >
      {summaries.length === 0 ? (
        <section className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/70 p-10 text-center">
          <EmptyHeadingTag className="text-2xl font-semibold text-zinc-100">
            Nenhum curso encontrado no banco de dados
          </EmptyHeadingTag>
          <p className="mt-2 text-sm text-zinc-400">
            Execute{" "}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">
              pnpm setup
            </code>{" "}
            para aplicar o contrato e popular os currículos iniciais.
          </p>
        </section>
      ) : (
        <section aria-labelledby="trilhas-disponiveis" className="space-y-8">
          <div className="flex flex-col gap-4 border-b border-zinc-800/80 pb-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <HeadingTag
                id="trilhas-disponiveis"
                className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
              >
                Trilhas de formação
              </HeadingTag>
              <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Escolha um curso ou estude qualquer disciplina livremente — as trilhas e pré-requisitos são recomendações para guiar sua jornada autodidata.
              </p>
            </div>

            {singleCourseMode ? (
              <Link
                href={routes.curriculum()}
                className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-800 bg-zinc-900/75 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white md:self-auto"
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
                      className="rounded-lg border border-zinc-800 bg-zinc-900/75 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white"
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
                summary={summary}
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
