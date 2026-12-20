import CourseWorkspaceShell from "@/features/progress/components/workspace/course-workspace-shell";
import { getCourseBySlug } from "@/server/services/course.service";
import {
  CourseParams,
  CourseParamsInput,
  courseParamsSchema,
} from "@/shared/schemas/params.schema";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";

async function CourseWorkspaceContent({
  children,
  params: rawParams,
}: {
  children: ReactNode;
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
    <CourseWorkspaceShell course={course}>
      {children}
    </CourseWorkspaceShell>
  );
}

export const CourseWorkspaceLayout = ({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<CourseParamsInput>;
}) => {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-3.5rem)]" />}>
      <CourseWorkspaceContent params={params}>
        {children}
      </CourseWorkspaceContent>
    </Suspense>
  );
};

export default CourseWorkspaceLayout;
