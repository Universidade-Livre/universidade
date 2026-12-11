import { routes } from "@/shared/lib/routes";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

const paramsSchema = z.object({
  courseSlug: z.string().min(1),
  semesterNumber: z.coerce.number().int().positive(),
});

export const LegacyCourseSemesterRedirectPage = async ({
  params: rawParams,
}: {
  params: Promise<z.input<typeof paramsSchema>>;
}) => {
  const params = paramsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug, semesterNumber } = params.data;
  redirect(`${routes.myCourse(courseSlug)}?etapa=${semesterNumber}`);
};

export default LegacyCourseSemesterRedirectPage;
