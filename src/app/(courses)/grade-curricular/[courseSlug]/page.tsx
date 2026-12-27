import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import CourseSkeleton from "@/features/courses/components/course/course-skeleton";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { getCourseBySlug } from "@/server/services/course.service";
import {
  CourseParams,
  CourseParamsInput,
  courseParamsSchema,
} from "@/shared/schemas/params.schema";
import { cacheLife, cacheTag } from "next/cache";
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

async function CachedCourseOverview({ courseSlug }: { courseSlug: string }) {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.course, CACHE_TAGS.courseBySlug(courseSlug));

  const course = await getCourseBySlug(courseSlug);
  if (!course) {
    return null;
  }

  return (
    <CoursesOverview
      courses={[course]}
      headingLevel="h2"
      singleCourseMode
    />
  );
}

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

  return <CachedCourseOverview courseSlug={courseSlug} />;
}

export const CoursePage = ({
  params,
}: {
  params: Promise<CourseParamsInput>;
}) => {
  return (
    <Suspense fallback={<CourseSkeleton />}>
      <CourseContent params={params} />
    </Suspense>
  );
};

export default CoursePage;
