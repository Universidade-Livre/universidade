import CourseWorkspaceShell from "@/features/progress/components/workspace/course-workspace-shell";
import { getAllCourses, getCourseBySlug } from "@/server/services/course.service";
import { notFound } from "next/navigation";
import { ReactNode } from "react";
import { z } from "zod";

const paramsSchema = z.object({
  courseSlug: z.string().min(1),
});

export const CourseWorkspaceLayout = async ({
  children,
  params: rawParams,
}: {
  children: ReactNode;
  params: Promise<z.input<typeof paramsSchema>>;
}) => {
  const params = paramsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const [course, allCourses] = await Promise.all([
    getCourseBySlug(params.data.courseSlug),
    getAllCourses(),
  ]);

  if (!course) {
    notFound();
  }

  return (
    <CourseWorkspaceShell course={course} allCourses={allCourses}>
      {children}
    </CourseWorkspaceShell>
  );
};

export default CourseWorkspaceLayout;
