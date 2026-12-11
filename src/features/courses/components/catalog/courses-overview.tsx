import CourseDossierCard from "@/features/courses/components/catalog/course-dossier-card";
import DisciplineExplorer from "@/features/courses/components/catalog/discipline-explorer";
import {
  computeCatalogTotals,
  flattenCatalogDisciplines,
  summarizeCourse,
} from "@/features/courses/lib/catalog";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import { Course } from "@/shared/types/course/course.interface";
import { Compass, Search } from "lucide-react";
import Link from "next/link";

interface CoursesOverviewProps {
  courses: Course[];
}

export const CoursesOverview = ({ courses }: CoursesOverviewProps) => {
  const summaries = courses.map(summarizeCourse);
  const totals = computeCatalogTotals(summaries);
  const disciplines = flattenCatalogDisciplines(courses);

  const filterCourses = summaries.map((summary) => ({
    slug: summary.course.slug,
    name: summary.course.alternativeName || summary.course.name,
    semestersCount: summary.semestersCount,
  }));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <header className="grid grid-cols-1 gap-8 rounded-2xl border border-zinc-800/90 bg-zinc-950/90 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/90 px-3 py-1 text-xs font-medium text-zinc-300">
            <Compass className="h-3.5 w-3.5 text-emerald-400" />
            <span>Rota de exemplo — Catálogo unificado</span>
          </div>

          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Currículos gratuitos organizados para estudar do início ao fim
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-zinc-300">
            Compare todas as trilhas disponíveis, explore as disciplinas de cada etapa e inicie qualquer aula diretamente — sem cadastro obrigatório.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="lg" className="bg-zinc-100 font-medium text-zinc-950 hover:bg-zinc-200">
              <a href="#explorar-disciplinas" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <span>Buscar disciplina</span>
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-zinc-700 bg-zinc-900/70 text-zinc-100 hover:bg-zinc-800"
            >
              <Link href={routes.myCourse()}>
                Ir para meus estudos
              </Link>
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/55 p-5 sm:p-6">
          <h2 className="text-sm font-medium text-zinc-300">
            Resumo do catálogo aberto
          </h2>
          <dl className="mt-4 divide-y divide-zinc-800/80 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-zinc-400">Cursos estruturados</dt>
              <dd className="font-mono font-semibold text-zinc-100">{totals.coursesCount}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-zinc-400">Etapas / semestres</dt>
              <dd className="font-mono font-semibold text-zinc-100">{totals.semestersCount}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-zinc-400">Disciplinas catalogadas</dt>
              <dd className="font-mono font-semibold text-zinc-100">{totals.subjectsCount}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-zinc-400">Videoaulas indexadas</dt>
              <dd className="font-mono font-semibold text-zinc-100">{totals.lessonsCount}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-zinc-400">Horas totais de conteúdo</dt>
              <dd className="font-mono font-semibold text-zinc-100">
                {totals.totalDurationSeconds > 0
                  ? formatDuration(totals.totalDurationSeconds)
                  : "Em catalogação"}
              </dd>
            </div>
            <div className="flex items-center justify-between pt-2.5">
              <dt className="text-zinc-400">Bibliografias indicadas</dt>
              <dd className="font-mono font-semibold text-zinc-100">{totals.booksCount}</dd>
            </div>
          </dl>
        </div>
      </header>

      {summaries.length === 0 ? (
        <section className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/70 p-10 text-center">
          <h2 className="text-xl font-semibold text-zinc-100">
            Nenhum curso encontrado no banco de dados
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Execute <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">npm run setup</code> para aplicar o contrato e popular os currículos iniciais.
          </p>
        </section>
      ) : (
        <>
          <section aria-labelledby="trilhas-disponiveis" className="space-y-5">
            <div className="space-y-1">
              <h2 id="trilhas-disponiveis" className="text-2xl font-semibold tracking-tight text-white">
                Trilhas de formação
              </h2>
              <p className="text-sm text-zinc-400">
                Alterne entre as etapas dentro de cada curso para visualizar as matérias antes de começar.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
              {summaries.map((summary) => (
                <CourseDossierCard key={summary.course.id} summary={summary} />
              ))}
            </div>
          </section>

          <DisciplineExplorer courses={filterCourses} disciplines={disciplines} />
        </>
      )}

      <footer className="flex flex-col items-start justify-between gap-4 rounded-xl border border-zinc-800/80 bg-zinc-900/45 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-zinc-100">
            Progresso salvo automaticamente
          </h2>
          <p className="text-sm text-zinc-400">
            Suas aulas concluídas ficam salvas neste navegador e são sincronizadas quando você cria uma conta gratuita.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <Button asChild variant="outline" className="border-zinc-700 bg-zinc-900/70 text-zinc-100 hover:bg-zinc-800">
            <Link href={routes.login()}>Entrar</Link>
          </Button>
          <Button asChild className="bg-zinc-100 text-zinc-950 hover:bg-zinc-200">
            <Link href={routes.signUp()}>Criar conta gratuita</Link>
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default CoursesOverview;
