import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { auth } from "@/server/auth/auth";
import { getCourseBySlug } from "@/server/services/course.service";
import { headers } from "next/headers";
import {
  CourseParams,
  CourseParamsInput,
  courseParamsSchema,
} from "@/shared/schemas/params.schema";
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

export const CoursePage = async ({
  params: rawParams,
}: {
  params: Promise<CourseParamsInput>;
}) => {
  const params = courseParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug }: CourseParams = params.data;
  const requestHeaders = await headers();
  const [course, session] = await Promise.all([
    getCourseBySlug(courseSlug),
    auth.api.getSession({ headers: requestHeaders }),
  ]);
  if (!course) {
    notFound();
  }

  return (
    <CoursesOverview
      courses={[course]}
      headingLevel="h2"
      singleCourseMode
      isAuthenticated={Boolean(session?.user)}
    />
  );
};

export default CoursePage;
