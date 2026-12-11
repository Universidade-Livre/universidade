import Course from "@/features/courses/components/course/course";
import { getCourseBySlug } from "@/server/services/course.service";
import { routes } from "@/shared/lib/routes";
import { Course as CourseType } from "@/shared/types/course/course.interface";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

const paramsSchema = z.object({
  courseSlug: z.string().min(1),
});

export const CoursePage = async ({
  params: rawParams,
}: {
  params: Promise<z.input<typeof paramsSchema>>;
}) => {
  const params = paramsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug } = params.data;
  const course: CourseType | null = await getCourseBySlug(courseSlug);
  if (!course) {
    notFound();
  }

  return (
    <div className="flex w-full flex-col items-center">
      <div className="container mx-auto mb-4 w-full max-w-6xl px-6 sm:px-8">
        <Link
          href={routes.curriculum()}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/75 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para trilhas de formação</span>
        </Link>
      </div>
      <Course course={course} />
    </div>
  );
};

export default CoursePage;
