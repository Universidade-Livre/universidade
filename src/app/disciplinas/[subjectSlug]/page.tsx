import { getFirstLessonIdBySubjectSlugOrId } from "@/server/services/subject.service";
import { routes } from "@/shared/lib/routes";
import {
  SubjectParams,
  SubjectParamsInput,
  subjectParamsSchema,
} from "@/shared/schemas/params.schema";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

async function SubjectRedirect({
  params: rawParams,
}: {
  params: Promise<SubjectParamsInput>;
}): Promise<never> {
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
}

export const SubjectPage = ({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) => {
  return (
    <Suspense fallback={null}>
      <SubjectRedirect params={params} />
    </Suspense>
  );
};

export default SubjectPage;
