import { getCourseBySlug } from "@/server/services/course.service";
import { routes } from "@/shared/lib/routes";
import { Course } from "@/shared/types/course/course.interface";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

const paramsSchema = z.object({
  courseSlug: z.string().min(1),
});

export const CourseProgressRedirectPage = async ({
  params: rawParams,
}: {
  params: Promise<z.input<typeof paramsSchema>>;
}) => {
  const params = paramsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug } = params.data;
  const course: Course | null = await getCourseBySlug(courseSlug);
  if (!course || course.semesters.length === 0) {
    notFound();
  }

  const firstSemesterNumber: number = Math.min(
    ...course.semesters.map((semester) => semester.number),
  );
  redirect(routes.myCourseSemester(courseSlug, firstSemesterNumber));
};

export default CourseProgressRedirectPage;
