import type { Metadata } from "next";
import CourseLibraryView from "@/features/progress/components/workspace/course-library-view";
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
    return { title: "Biblioteca | Universidade Brasileira Livre" };
  }
  const course = await getCourseBySlug(params.data.courseSlug);
  return {
    title: course
      ? `Biblioteca e Leituras | ${course.name} | UBL`
      : "Biblioteca | Universidade Brasileira Livre",
  };
};

async function LibraryContent({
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

  return <CourseLibraryView course={course} />;
}

export default function CourseLibraryPage({
  params,
}: {
  params: Promise<CourseParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LibraryContent params={params} />
    </Suspense>
  );
}
