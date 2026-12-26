"use client";

import bannerSimpleImg from "@/assets/bannerSimple.png";
import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import { summarizeCourse } from "@/features/courses/lib/catalog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { Course } from "@/shared/types/course/course.interface";
import { ArrowRight, BookOpen, Compass, Cpu, Sigma } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo, useMemo } from "react";

interface TrackCatalogCardProps {
  course: Course;
  isActiveFilter: boolean;
  onFilterTrack: (courseSlug: string) => void;
}

export const TrackCatalogCard = memo(
  ({ course, isActiveFilter, onFilterTrack }: TrackCatalogCardProps) => {
    const summary = useMemo(() => summarizeCourse(course), [course]);
    const theme = useMemo(
      () => getCourseVisualTheme(course.slug),
      [course.slug],
    );
    const isMath = course.slug.includes("matem");

    return (
      <article
        className={cn(
          "group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-xl border bg-card p-5 transition-colors",
          isActiveFilter
            ? isMath
              ? "border-ubl-blue-text/60"
              : "border-ubl-green/60"
            : isMath
              ? "border-border-subtle hover:border-ubl-blue-text/45"
              : "border-border-subtle hover:border-ubl-green/45",
        )}
      >
        <Image
          src={theme.image}
          alt={course.name}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30 transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-card via-card/90 to-card/45"
        />

        <div className="relative z-10 space-y-2">
          <Badge variant={isMath ? "info" : "success"}>
            {isMath ? (
              <Sigma className="h-3 w-3" />
            ) : (
              <Cpu className="h-3 w-3" />
            )}
            <span>{isMath ? "Matemática & Teoria" : "Tecnologia & Sistemas"}</span>
          </Badge>

          <h3 className="max-w-md text-lg font-semibold tracking-tight text-foreground">
            <Link
              href={routes.myCourse(course.slug)}
              prefetch={false}
              className="transition-colors hover:text-ubl-blue-text focus-visible:outline-none focus-visible:underline"
            >
              {course.name}
            </Link>
          </h3>

          <p className="max-w-md line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {theme.tagline}
          </p>
        </div>

        <div className="relative z-10 mt-5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{`${summary.subjectsCount} cursos disponíveis`}</span>
          </span>

          <Button
            type="button"
            variant={isActiveFilter ? "brand-blue" : "secondary"}
            size="xs"
            onClick={() => onFilterTrack(course.slug)}
          >
            <span>
              {isActiveFilter
                ? "Filtrado"
                : `Explorar ${course.alternativeName || course.name}`}
            </span>
            <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </article>
    );
  },
);

interface StandaloneTrackCardProps {
  subjectsCount: number;
  isActiveFilter: boolean;
  onFilterStandalone: () => void;
}

export const StandaloneTrackCard = memo(
  ({
    subjectsCount,
    isActiveFilter,
    onFilterStandalone,
  }: StandaloneTrackCardProps) => {
    return (
      <article
        className={cn(
          "group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-xl border bg-card p-5 transition-colors",
          isActiveFilter
            ? "border-ubl-green/60"
            : "border-border-subtle hover:border-ubl-green/45",
        )}
      >
        <Image
          src={bannerSimpleImg}
          alt="Especializações e Cursos Livres"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30 transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-card via-card/90 to-card/45"
        />

        <div className="relative z-10 space-y-2">
          <Badge variant="success">
            <Compass className="h-3 w-3" />
            <span>Acesso livre</span>
          </Badge>

          <h3 className="max-w-md text-lg font-semibold tracking-tight text-foreground">
            Especializações e Cursos Livres
          </h3>

          <p className="max-w-md line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            Aprofunde-se em DevOps, Desenvolvimento Web, Ciência de Dados,
            Segurança, Computação Gráfica e Embarcados.
          </p>
        </div>

        <div className="relative z-10 mt-5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{`${subjectsCount} cursos disponíveis`}</span>
          </span>

          <Button
            type="button"
            variant={isActiveFilter ? "brand" : "secondary"}
            size="xs"
            onClick={onFilterStandalone}
          >
            <span>{isActiveFilter ? "Filtrado" : "Explorar livres"}</span>
            <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </article>
    );
  },
);
