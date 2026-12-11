import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb";
import { routes } from "@/shared/lib/routes";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

interface LessonProgressBreadcrumbProps {
  lesson: Lesson;
}

export const LessonProgressBreadcrumb = ({
  lesson,
}: LessonProgressBreadcrumbProps) => {
  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="min-w-0 flex-nowrap text-xs text-zinc-400 sm:text-sm">
        <BreadcrumbItem className="hidden sm:inline-flex shrink-0">
          <BreadcrumbLink asChild>
            <Link
              href={routes.myCourse(lesson.info.course.slug)}
              className="truncate transition-colors hover:text-zinc-100"
            >
              {lesson.info.course.alternativeName || lesson.info.course.name}
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator className="hidden sm:inline-flex shrink-0">
          <ChevronRight size={14} />
        </BreadcrumbSeparator>

        <BreadcrumbItem className="shrink-0">
          <BreadcrumbLink asChild>
            <Link
              href={routes.myCourseSemester(
                lesson.info.course.slug,
                lesson.info.semester.number,
              )}
              className="transition-colors hover:text-zinc-100"
            >
              {`Etapa ${lesson.info.semester.number}`}
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator className="shrink-0">
          <ChevronRight size={14} />
        </BreadcrumbSeparator>

        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="block truncate font-medium text-zinc-200">
            {lesson.info.subject.name}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default LessonProgressBreadcrumb;
