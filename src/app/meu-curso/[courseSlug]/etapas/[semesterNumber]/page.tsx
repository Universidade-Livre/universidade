import { routes } from "@/shared/lib/routes";
import {
  SemesterParams,
  SemesterParamsInput,
  semesterParamsSchema,
} from "@/shared/schemas/params.schema";
import { notFound, redirect } from "next/navigation";

export const LegacyCourseSemesterRedirectPage = async ({
  params: rawParams,
}: {
  params: Promise<SemesterParamsInput>;
}) => {
  const params = semesterParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug, semesterNumber }: SemesterParams = params.data;
  redirect(`${routes.myCourse(courseSlug)}?etapa=${semesterNumber}`);
};

export default LegacyCourseSemesterRedirectPage;
