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

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="min-w-0 flex-nowrap text-xs text-zinc-400 sm:text-sm">
        {subject.tracks.length === 1 && primaryTrack ? (
          <>
            <BreadcrumbItem className="hidden shrink-0 sm:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  href={routes.myCourse(primaryTrack.course.slug)}
                  prefetch={false}
                  className="truncate transition-colors hover:text-zinc-100"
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
                  className="transition-colors hover:text-zinc-100"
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
                  href={routes.myCourse()}
                  prefetch={false}
                  className="transition-colors hover:text-zinc-100"
                >
                  {subject.tracks.length > 1
                    ? "Disciplina compartilhada"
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
              className="block truncate font-medium text-zinc-200 transition-colors hover:text-white"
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
