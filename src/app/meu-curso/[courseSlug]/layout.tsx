import CourseWorkspaceShell from "@/features/progress/components/workspace/course-workspace-shell";
import { getCourseBySlug } from "@/server/services/course.service";
import {
  CourseParams,
  CourseParamsInput,
  courseParamsSchema,
} from "@/shared/schemas/params.schema";
import { notFound } from "next/navigation";
import { ReactNode } from "react";

export const CourseWorkspaceLayout = async ({
  children,
  params: rawParams,
}: {
  children: ReactNode;
  params: Promise<CourseParamsInput>;
}) => {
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
};

export default CourseWorkspaceLayout;
