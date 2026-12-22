import type { Metadata } from "next";
import CourseCommunityView from "@/features/progress/components/workspace/course-community-view";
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
    return { title: "Comunidade | Universidade Brasileira Livre" };
  }
  const course = await getCourseBySlug(params.data.courseSlug);
  return {
    title: course
      ? `Fórum e Comunidade | ${course.name} | UBL`
      : "Comunidade | Universidade Brasileira Livre",
  };
};

async function CommunityContent({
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

  return <CourseCommunityView course={course} />;
}

export default function CourseCommunityPage({
  params,
}: {
  params: Promise<CourseParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CommunityContent params={params} />
    </Suspense>
  );
}
