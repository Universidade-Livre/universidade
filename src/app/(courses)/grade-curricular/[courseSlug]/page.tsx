import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { getCourseBySlug } from "@/server/services/course.service";
import {
  CourseParams,
  CourseParamsInput,
  courseParamsSchema,
} from "@/shared/schemas/params.schema";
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
      title: "Grade Curricular | Universidade Brasileira Livre",
    };
  }

  const course = await getCourseBySlug(params.data.courseSlug);
  if (!course) {
    return {
      title: "Grade Curricular | Universidade Brasileira Livre",
    };
  }

  return {
    title: `${course.name} | Grade Curricular | Universidade Brasileira Livre`,
    description: `Explore as etapas, disciplinas, carga horária e pré-requisitos de ${course.name}.`,
  };
};

async function CourseContent({
  params: rawParams,
}: {
  params: Promise<CourseParamsInput>;
}) {
  const params = courseParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug }: CourseParams = params.data;
  const course = await getCourseBySlug(courseSlug);
  if (!course) {
    notFound();
  }

  return (
    <CoursesOverview
      courses={[course]}
      headingLevel="h2"
      singleCourseMode
    />
  );
}

export const CoursePage = ({
  params,
}: {
  params: Promise<CourseParamsInput>;
}) => {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CourseContent params={params} />
    </Suspense>
  );
};

export default CoursePage;
