import type { Metadata } from "next";
import LabsPanel from "@/features/learning/components/panels/labs-panel";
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
    return { title: "Laboratórios | UBL" };
  }
  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  return {
    title: detail
      ? `Laboratórios | ${detail.subject.name} | UBL`
      : "Laboratórios | UBL",
  };
};

async function LabsContent({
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
  return <LabsPanel entries={bundle.labs.map((lab) => ({ lab }))} />;
}

export default function SubjectLabsPage({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" />}>
      <LabsContent params={params} />
    </Suspense>
  );
}
