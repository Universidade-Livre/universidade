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
import { Suspense } from "react";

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

async function CourseProgressContent({
  params: rawParams,
}: {
  params: Promise<CourseParamsInput>;
}) {
  const params = courseParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug }: CourseParams = params.data;
  const course: Course | null = await getCourseBySlug(courseSlug);
  if (!course) {
    notFound();
  }

  return (
    <div className="min-h-0 w-full flex-1 lg:overflow-y-auto">
      <CourseProgressDashboard course={course} />
    </div>
  );
}

export const CourseProgressPage = ({
  params,
}: {
  params: Promise<CourseParamsInput>;
}) => {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CourseProgressContent params={params} />
    </Suspense>
  );
};

export default CourseProgressPage;
