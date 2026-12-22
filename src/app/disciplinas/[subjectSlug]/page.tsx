import type { Metadata } from "next";
import SubjectStudyHub from "@/features/learning/components/subject-hub/subject-study-hub";
import { getSubjectDetailBySlugOrId } from "@/server/services/subject.service";
import {
  SubjectParams,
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
    return { title: "Disciplina | Universidade Brasileira Livre" };
  }

  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  if (!detail) {
    return { title: "Disciplina | Universidade Brasileira Livre" };
  }

  return {
    title: `${detail.subject.name} | Plano de Ensino | UBL`,
    description:
      detail.subject.description ??
      `Plano de aulas, leituras técnicas, laboratórios, questões e bibliografia de ${detail.subject.name} na Universidade Brasileira Livre.`,
  };
};

async function SubjectContent({
  params: rawParams,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  const params = subjectParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { subjectSlug }: SubjectParams = params.data;
  const detail = await getSubjectDetailBySlugOrId(subjectSlug);
  if (!detail) {
    notFound();
  }

  return <SubjectStudyHub subject={detail.subject} lessons={detail.lessons} />;
}

export default function SubjectPage({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" />}>
      <SubjectContent params={params} />
    </Suspense>
  );
}
