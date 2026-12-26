import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { ArrowRight, Binary, Calculator, GitBranch } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const OFFICIAL_TRACKS = [
  {
    slug: "ciencia-da-computacao",
    name: "Ciência da Computação",
    icon: Binary,
  },
  {
    slug: "matematica",
    name: "Matemática",
    icon: Calculator,
  },
] as const;

export const HomeTracksSection = () => {
  return (
    <section
      aria-labelledby="home-tracks-heading"
      className="border-t border-border-subtle bg-background px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <h2
              id="home-tracks-heading"
              className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Trilhas oficiais
            </h2>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
              Currículos completos organizados por etapas, com aulas em vídeo e
              mapa de pré-requisitos.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="self-start sm:self-auto"
          >
            <Link href={routes.curriculum()}>
              <span>Ver grade completa</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {OFFICIAL_TRACKS.map((track) => {
            const Icon = track.icon;
            const theme = getCourseVisualTheme(track.slug);

            return (
              <article
                key={track.slug}
                className="group relative flex min-h-72 flex-col justify-between overflow-hidden rounded-2xl bg-card transition-colors"
              >
                <Image
                  src={theme.image}
                  alt={`Capa do curso ${track.name}`}
                  fill
                  className="object-cover h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-linear-to-r from-background/90 via-background/82 to-background/45" />
              

                <div className="relative z-10 flex flex-1 flex-col justify-between gap-8 p-6 sm:p-7">
                  <div className="space-y-4">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl bg-background/90 ${theme.accentText}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight text-foreground">
                        {track.name}
                      </h3>
                      <p className="max-w-md text-sm leading-relaxed text-foreground/80">
                        {theme.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={routes.curriculum(track.slug)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/85 transition-colors hover:text-foreground"
                    >
                      <GitBranch
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 ${theme.accentText}`}
                      />
                      <span>Explorar pré-requisitos</span>
                    </Link>

                    <Button asChild size="sm" variant={theme.buttonVariant}>
                      <Link href={routes.myCourse(track.slug)}>
                        <span>Acessar trilha</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
