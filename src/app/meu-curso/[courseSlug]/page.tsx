import type { Metadata } from "next";
import CourseProgressDashboard from "@/features/progress/components/workspace/course-progress-dashboard";
import { getCourseBySlug } from "@/server/services/course.service";
import {
  CourseParams,
  CourseParamsInput,
  courseParamsSchema,
} from "@/shared/schemas/params.schema";
import { Course } from "@/shared/types/course/course.interface";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export const generateMetadata = async ({
  params: rawParams,
}: {
  params: Promise<CourseParamsInput>;
}): Promise<Metadata> => {
  const params = courseParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    return {
      title: "Meu Curso | Universidade Brasileira Livre",
    };
  }

  const course = await getCourseBySlug(params.data.courseSlug);
  if (!course) {
    return {
      title: "Meu Curso | Universidade Brasileira Livre",
    };
  }

  return {
    title: `${course.name} | Meu Curso | Universidade Brasileira Livre`,
    description: `Acompanhe todas as etapas e disciplinas de ${course.name} em uma única página.`,
  };
};

export const CourseProgressPage = async ({
  params: rawParams,
  searchParams: rawSearchParams,
}: {
  params: Promise<CourseParamsInput>;
  searchParams?: Promise<{ etapa?: string }>;
}) => {
  const params = courseParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug }: CourseParams = params.data;
  const course: Course | null = await getCourseBySlug(courseSlug);
  if (!course) {
    notFound();
  }

  const resolvedSearchParams = rawSearchParams ? await rawSearchParams : {};
  const parsedStage = Number(resolvedSearchParams.etapa);
  const initialSemesterNumber =
    Number.isInteger(parsedStage) &&
    course.semesters.some((semester) => semester.number === parsedStage)
      ? parsedStage
      : null;

  return (
    <div className="min-h-0 w-full flex-1 lg:overflow-y-auto">
      <CourseProgressDashboard
        key={initialSemesterNumber ?? "all"}
        course={course}
        initialSemesterNumber={initialSemesterNumber}
      />
    </div>
  );
};

export default CourseProgressPage;
