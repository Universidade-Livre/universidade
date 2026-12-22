import type { Metadata } from "next";
import CoursePracticeView from "@/features/progress/components/workspace/course-practice-view";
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
    return { title: "Prática | Universidade Brasileira Livre" };
  }
  const course = await getCourseBySlug(params.data.courseSlug);
  return {
    title: course
      ? `Labs e Questões | ${course.name} | UBL`
      : "Prática | Universidade Brasileira Livre",
  };
};

async function PracticeContent({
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

  return <CoursePracticeView course={course} />;
}

export default function CoursePracticePage({
  params,
}: {
  params: Promise<CourseParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <PracticeContent params={params} />
    </Suspense>
  );
}
