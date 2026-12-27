import type { Metadata } from "next";
import CourseProgressSkeleton from "@/features/progress/components/courses-progress/course-progress/course-progress-skeleton";
import CourseProgressDashboard from "@/features/progress/components/workspace/course-progress-dashboard";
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

async function CachedCourseProgressDashboard({
  courseSlug,
}: {
  courseSlug: string;
}) {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.course, CACHE_TAGS.courseBySlug(courseSlug));

  const course = await getCourseBySlug(courseSlug);
  if (!course) {
    return null;
  }

  return (
    <div className="min-h-0 w-full flex-1 lg:overflow-y-auto">
      <CourseProgressDashboard course={course} />
    </div>
  );
}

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
  const course = await getCourseBySlug(courseSlug);
  if (!course) {
    notFound();
  }

  return <CachedCourseProgressDashboard courseSlug={courseSlug} />;
}

export const CourseProgressPage = ({
  params,
}: {
  params: Promise<CourseParamsInput>;
}) => {
  return (
    <Suspense fallback={<CourseProgressSkeleton />}>
      <CourseProgressContent params={params} />
    </Suspense>
  );
};

export default CourseProgressPage;
