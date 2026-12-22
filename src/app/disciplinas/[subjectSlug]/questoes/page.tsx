import type { Metadata } from "next";
import QuestionsPanel from "@/features/learning/components/panels/questions-panel";
import { getSubjectResourceBundle } from "@/features/learning/lib/subject-resources";
import { getSubjectDetailBySlugOrId } from "@/server/services/subject.service";
import {
  SubjectParamsInput,
  subjectParamsSchema,
} from "@/shared/schemas/params.schema";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const generateMetadata = async ({
  params: rawParams,
}: {
  params: Promise<SubjectParamsInput>;
}): Promise<Metadata> => {
  const params = subjectParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    return { title: "Questões | UBL" };
  }
  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  return {
    title: detail
      ? `Questões de Fixação | ${detail.subject.name} | UBL`
      : "Questões | UBL",
  };
};

async function QuestionsContent({
  params: rawParams,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  const params = subjectParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }
  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  if (!detail) {
    notFound();
  }

  const bundle = getSubjectResourceBundle(detail.subject);
  return (
    <QuestionsPanel
      entries={bundle.questions.map((question) => ({ question }))}
    />
  );
}

export default function SubjectQuestionsPage({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" />}>
      <QuestionsContent params={params} />
    </Suspense>
  );
}
