import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb";
import { routes } from "@/shared/lib/routes";
import { Subject } from "@/shared/types/course/subject.interface";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

interface LessonProgressBreadcrumbProps {
  subject: Subject;
}

export const LessonProgressBreadcrumb = ({
  subject,
}: LessonProgressBreadcrumbProps) => {
  const primaryTrack = subject.tracks[0];
  const freeParentHref =
    subject.tracks.length === 0 && subject.category
      ? `${routes.subjects()}?categoria=${encodeURIComponent(subject.category)}`
      : routes.subjects();

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="min-w-0 flex-nowrap text-xs text-muted-foreground sm:text-sm">
        {subject.tracks.length === 1 && primaryTrack ? (
          <>
            <BreadcrumbItem className="hidden shrink-0 sm:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  href={routes.myCourse(primaryTrack.course.slug)}
                  prefetch={false}
                  className="truncate transition-colors hover:text-foreground"
                >
                  {primaryTrack.course.alternativeName ||
                    primaryTrack.course.name}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden shrink-0 sm:inline-flex">
              <ChevronRight size={14} />
            </BreadcrumbSeparator>

            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink asChild>
                <Link
                  href={routes.myCourse(
                    primaryTrack.course.slug,
                    primaryTrack.semester.number,
                  )}
                  prefetch={false}
                  className="transition-colors hover:text-foreground"
                >
                  {`Etapa ${primaryTrack.semester.number}`}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="shrink-0">
              <ChevronRight size={14} />
            </BreadcrumbSeparator>
          </>
        ) : (
          <>
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink asChild>
                <Link
                  href={freeParentHref}
                  prefetch={false}
                  className="transition-colors hover:text-foreground"
                >
                  {subject.tracks.length > 1
                    ? "Disciplinas"
                    : subject.category ?? "Cursos livres"}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="shrink-0">
              <ChevronRight size={14} />
            </BreadcrumbSeparator>
          </>
        )}

        <BreadcrumbItem className="min-w-0">
          <BreadcrumbLink asChild>
            <Link
              href={routes.subject(subject.slug)}
              prefetch={false}
              className="block truncate font-medium text-foreground transition-colors hover:text-ubl-blue-text"
            >
              {subject.name}
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default LessonProgressBreadcrumb;
