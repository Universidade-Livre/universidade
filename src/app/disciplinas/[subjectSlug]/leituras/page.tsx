import type { Metadata } from "next";
import DocumentsPanel from "@/features/learning/components/panels/documents-panel";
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
    return { title: "Leituras | UBL" };
  }
  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  return {
    title: detail
      ? `Leituras Técnicas | ${detail.subject.name} | UBL`
      : "Leituras | UBL",
  };
};

async function ReadingsContent({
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
    <DocumentsPanel
      entries={bundle.documents.map((document) => ({ document }))}
    />
  );
}

export default function SubjectReadingsPage({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" />}>
      <ReadingsContent params={params} />
    </Suspense>
  );
}
