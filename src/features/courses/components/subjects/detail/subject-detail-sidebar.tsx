import { Button } from "@/shared/components/ui/button";
import { Surface } from "@/shared/components/ui/surface";
import { routes } from "@/shared/lib/routes";
import type { Subject } from "@/shared/types/course/subject.interface";
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  Layers,
  Map,
} from "lucide-react";
import Link from "next/link";

interface SubjectDetailSidebarProps {
  subject: Subject;
}

export const SubjectDetailSidebar = ({
  subject,
}: SubjectDetailSidebarProps) => {
  const isStandalone = subject.tracks.length === 0;

  return (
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
              Este é um curso livre / especialização independente das trilhas
              universitárias fixas. Você pode estudá-lo em qualquer momento da
              sua jornada.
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
              Este curso faz parte das trilhas recomendadas abaixo:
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
            Nenhum pré-requisito recomendado — comece direto pela primeira aula.
          </p>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Opcionais: você pode assistir livremente, mas revisar estes cursos
              ajuda a construir base:
            </p>
            <div className="flex flex-wrap gap-2">
              {subject.prerequisites.map((prereq) => (
                <Button key={prereq.id} variant="secondary" size="xs" asChild>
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
            Nenhum livro ou material complementar vinculado a este curso.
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
  );
};
