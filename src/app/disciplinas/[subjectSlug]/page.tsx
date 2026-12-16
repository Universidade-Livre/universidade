import { getFirstLessonIdBySubjectSlugOrId } from "@/server/services/subject.service";
import { routes } from "@/shared/lib/routes";
import {
  SubjectParams,
  SubjectParamsInput,
  subjectParamsSchema,
} from "@/shared/schemas/params.schema";
import { notFound, redirect } from "next/navigation";

export const SubjectPage = async ({
  params: rawParams,
}: {
  params: Promise<SubjectParamsInput>;
}) => {
  const params = subjectParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { subjectSlug }: SubjectParams = params.data;
  const firstLessonId = await getFirstLessonIdBySubjectSlugOrId(subjectSlug);
  if (!firstLessonId) {
    notFound();
  }

  redirect(routes.lesson(firstLessonId));
};

export default SubjectPage;
