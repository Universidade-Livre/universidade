import {
  getSubjectArtwork,
  SubjectIsometricArt,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { formatDuration } from "@/shared/lib/time";
import type { Subject } from "@/shared/types/course/subject.interface";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface SubjectDetailRelatedProps {
  relatedSubjects: Subject[];
}

export const SubjectDetailRelated = ({
  relatedSubjects,
}: SubjectDetailRelatedProps) => {
  if (relatedSubjects.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="continue-explorando" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="continue-explorando"
          className="text-xl font-semibold tracking-tight text-foreground"
        >
          Continue explorando
        </h2>
        <Button variant="ghost" size="sm" asChild>
          <Link href={routes.subjects()}>
            <span>Ver todo o catálogo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {relatedSubjects.map((related) => {
          const { motif: relatedMotif, domain: relatedDomain } =
            getSubjectArtwork(related);

          return (
            <Link
              key={related.id}
              href={routes.subject(related.slug)}
              prefetch={false}
              className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-card transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="relative h-24 w-full shrink-0">
                <SubjectIsometricArt
                  motif={relatedMotif}
                  domain={relatedDomain}
                  className="h-full w-full"
                />
                {Boolean(related.category) && (
                  <span className="absolute top-2 left-2 max-w-[85%] truncate rounded-md bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
                    {related.category}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-ubl-blue-text">
                  {related.name}
                </h3>
                <div className="flex items-center justify-between gap-2 text-xs tabular-nums text-muted-foreground">
                  <span>{`${related.lessons} aulas`}</span>
                  {related.lessonsDurationSeconds > 0 && (
                    <span>
                      {formatDuration(related.lessonsDurationSeconds)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
