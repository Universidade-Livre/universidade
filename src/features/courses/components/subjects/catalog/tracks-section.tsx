"use client";

import {
  StandaloneTrackCard,
  TrackCatalogCard,
} from "@/features/courses/components/subjects/track-catalog-card";
import type { CourseTrackCardItem } from "@/features/courses/lib/catalog";
import type { SubjectOriginFilter } from "@/features/courses/lib/subject-catalog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { memo, useCallback } from "react";

interface TracksSectionProps {
  courses: readonly CourseTrackCardItem[];
  standaloneCount: number;
  activeOrigin: SubjectOriginFilter;
  onFilterOrigin: (origin: SubjectOriginFilter) => void;
}

export const TracksSection = memo(
  ({
    courses,
    standaloneCount,
    activeOrigin,
    onFilterOrigin,
  }: TracksSectionProps) => {
    const handleFilterStandalone = useCallback(() => {
      onFilterOrigin("standalone");
    }, [onFilterOrigin]);

    const totalTrackCards = courses.length + (standaloneCount > 0 ? 1 : 0);

    if (totalTrackCards === 0) {
      return null;
    }

    return (
      <section
        id="trilhas-de-formacao"
        aria-labelledby="trilhas-heading"
        className="scroll-mt-20 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2
              id="trilhas-heading"
              className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              Trilhas de formação
            </h2>
            <Badge variant="secondary" className="tabular-nums">
              {totalTrackCards}
            </Badge>
          </div>

          <Button variant="ghost" size="xs" asChild>
            <Link href={routes.curriculum()}>
              <span>Ver grades</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div
          className={cn(
            "grid grid-cols-1 gap-4 md:grid-cols-2",
            totalTrackCards >= 3 && "lg:grid-cols-3",
          )}
        >
          {courses.map((course) => (
            <TrackCatalogCard
              key={course.id}
              course={course}
              isActiveFilter={activeOrigin === course.slug}
              onFilterTrack={onFilterOrigin}
            />
          ))}

          {standaloneCount > 0 && (
            <StandaloneTrackCard
              subjectsCount={standaloneCount}
              isActiveFilter={activeOrigin === "standalone"}
              onFilterStandalone={handleFilterStandalone}
            />
          )}
        </div>
      </section>
    );
  },
);
