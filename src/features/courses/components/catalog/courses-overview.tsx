import CourseDossierCard from "@/features/courses/components/catalog/course-dossier-card";
import { summarizeCourse } from "@/features/courses/lib/catalog";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { Course } from "@/shared/types/course/course.interface";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";


type CourseSummary = ReturnType<typeof summarizeCourse>;

interface CoursesOverviewProps {
  courses: Course[];
  headingLevel?: "h1" | "h2";
  compactTopSpacing?: boolean;
  singleCourseMode?: boolean;
  isAuthenticated?: boolean;
}

const BASE_CONTAINER_CLASSES =
  "mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 sm:px-8 lg:px-10";


const EmptyCatalogState = ({
  headingLevel: HeadingTag,
}: {
  headingLevel: "h1" | "h2";
}) => (
  <section className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/70 p-10 text-center">
    <HeadingTag className="text-2xl font-semibold text-zinc-100">
      Nenhum curso encontrado no banco de dados
    </HeadingTag>
    {process.env.NODE_ENV === "development" ? (
      <p className="mt-2 text-sm text-zinc-400">
        Execute{" "}
        <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">
          pnpm setup
        </code>{" "}
        para aplicar o contrato e popular os currículos iniciais.
      </p>
    ) : (
      <p className="mt-2 text-sm text-zinc-400">
        Nenhuma trilha de formação está disponível no momento.
      </p>
    )}
  </section>
);

const GuestProgressFooter = () => (
  <footer className="flex flex-col items-start justify-between gap-4 rounded-xl border border-zinc-800/80 bg-zinc-900/45 p-6 sm:flex-row sm:items-center">
    <div className="space-y-1">
      <p className="text-base font-semibold text-zinc-100">
        Progresso salvo automaticamente
      </p>
      <p className="text-sm text-zinc-400">
        Suas aulas concluídas ficam salvas neste navegador e são sincronizadas quando você cria uma conta gratuita.
      </p>
    </div>
    <div className="flex shrink-0 items-center gap-2.5">
      <Button
        asChild
        variant="outline"
        className="border-zinc-700 bg-zinc-900/70 text-zinc-100 hover:bg-zinc-800"
      >
        <Link href={routes.login()}>Entrar</Link>
      </Button>
      <Button asChild className="bg-zinc-100 text-zinc-950 hover:bg-zinc-200">
        <Link href={routes.signUp()}>Criar conta gratuita</Link>
      </Button>
    </div>
  </footer>
);

const CatalogHeaderActions = ({
  summaries,
  singleCourseMode,
}: {
  summaries: CourseSummary[];
  singleCourseMode: boolean;
}) => {
  if (singleCourseMode) {
    return (
      <Link
        href={routes.curriculum()}
        className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-800 bg-zinc-900/75 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white md:self-auto"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Ver todos os cursos</span>
      </Link>
    );
  }

  if (summaries.length <= 1) {
    return null;
  }

  return (
    <nav aria-label="Atalhos para cursos" className="flex flex-wrap items-center gap-2">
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
  );
};

export const CoursesOverview = ({
  courses,
  headingLevel = "h1",
  compactTopSpacing = headingLevel === "h2",
  singleCourseMode = false,
  isAuthenticated = false,
}: CoursesOverviewProps) => {
  const summaries = courses.map(summarizeCourse);
  const HeadingTag = headingLevel;

  const spacingClasses = compactTopSpacing
    ? "pt-2 pb-12 sm:pt-4 sm:pb-14"
    : "py-10 sm:py-12";

  return (
    <div className={`${BASE_CONTAINER_CLASSES} ${spacingClasses}`}>
      {summaries.length === 0 ? (
        <EmptyCatalogState headingLevel={HeadingTag} />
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
                Escolha um curso e navegue pelas etapas para visualizar todas as disciplinas, carga horária, pré-requisitos e iniciar qualquer aula.
              </p>
            </div>

            <CatalogHeaderActions
              summaries={summaries}
              singleCourseMode={singleCourseMode}
            />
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

      {!isAuthenticated && <GuestProgressFooter />}
    </div>
  );
};
export default CoursesOverview;
