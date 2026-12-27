"use client";

import bannerSimpleImg from "@/assets/bannerSimple.png";
import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import type { CourseTrackCardItem } from "@/features/courses/lib/catalog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { memo, type ReactNode, useMemo } from "react";

interface TrackCardShellProps {
  image: StaticImageData;
  imageAlt: string;
  borderClassName: string;
  badge?: ReactNode;
  title: ReactNode;
  description: string;
  subjectsCount: number;
  ctaLabel: string;
  ctaVariant: "brand" | "brand-blue" | "secondary";
  onClick: () => void;
}

const TrackCardShell = ({
  image,
  imageAlt,
  borderClassName,
  badge,
  title,
  description,
  subjectsCount,
  ctaLabel,
  ctaVariant,
  onClick,
}: TrackCardShellProps) => (
  <article
    className={cn(
      "group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-xl border bg-card p-5 transition-colors",
      borderClassName,
    )}
  >
    <Image
      src={image}
      alt={imageAlt}
      className="absolute inset-0 h-full w-full object-cover object-center opacity-30 transition-transform duration-300 group-hover:scale-[1.03]"
    />
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-linear-to-r from-card via-card/90 to-card/45"
    />

    <div className="relative z-10 space-y-2">
      {badge}
      <h3 className="max-w-md text-lg font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="max-w-md line-clamp-2 text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>

    <div className="relative z-10 mt-5 flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
        <BookOpen className="h-3.5 w-3.5" />
        <span>{`${subjectsCount} cursos disponíveis`}</span>
      </span>

      <Button type="button" variant={ctaVariant} size="xs" onClick={onClick}>
        <span>{ctaLabel}</span>
        <ArrowRight className="h-3 w-3" />
      </Button>
    </div>
  </article>
);

interface TrackCatalogCardProps {
  course: CourseTrackCardItem;
  isActiveFilter: boolean;
  onFilterTrack: (courseSlug: string) => void;
}

export const TrackCatalogCard = memo(
  ({ course, isActiveFilter, onFilterTrack }: TrackCatalogCardProps) => {
    const theme = useMemo(
      () => getCourseVisualTheme(course.slug),
      [course.slug],
    );
    const isMath = course.slug.includes("matem");

    const borderClassName = isActiveFilter
      ? isMath
        ? "border-ubl-blue-text/60"
        : "border-ubl-green/60"
      : isMath
        ? "border-border-subtle hover:border-ubl-blue-text/45"
        : "border-border-subtle hover:border-ubl-green/45";

    return (
      <TrackCardShell
        image={theme.image}
        imageAlt={course.name}
        borderClassName={borderClassName}
        title={
          <Link
            href={routes.myCourse(course.slug)}
            prefetch={false}
            className="transition-colors hover:text-ubl-blue-text focus-visible:outline-none focus-visible:underline"
          >
            {course.name}
          </Link>
        }
        description={theme.tagline}
        subjectsCount={course.subjectsCount}
        ctaLabel={
          isActiveFilter
            ? "Filtrado"
            : `Explorar ${course.alternativeName || course.name}`
        }
        ctaVariant={isActiveFilter ? "brand-blue" : "secondary"}
        onClick={() => onFilterTrack(course.slug)}
      />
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
  }: StandaloneTrackCardProps) => (
    <TrackCardShell
      image={bannerSimpleImg}
      imageAlt="Especializações e Cursos Livres"
      borderClassName={
        isActiveFilter
          ? "border-ubl-green/60"
          : "border-border-subtle hover:border-ubl-green/45"
      }
      badge={
        <Badge variant="success">
          <Compass className="h-3 w-3" />
          <span>Acesso livre</span>
        </Badge>
      }
      title="Especializações e Cursos Livres"
      description="Aprofunde-se em DevOps, Desenvolvimento Web, Ciência de Dados, Segurança, Computação Gráfica e Embarcados."
      subjectsCount={subjectsCount}
      ctaLabel={isActiveFilter ? "Filtrado" : "Explorar livres"}
      ctaVariant={isActiveFilter ? "brand" : "secondary"}
      onClick={onFilterStandalone}
    />
  ),
);
