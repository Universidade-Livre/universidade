import type { Metadata } from "next";
import CommunityDebatePanel from "@/features/learning/components/panels/community-debate-panel";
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
    return { title: "Fórum | UBL" };
  }
  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  return {
    title: detail
      ? `Fórum | ${detail.subject.name} | UBL`
      : "Fórum | UBL",
  };
};

async function CommunityContent({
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
    <CommunityDebatePanel
      entries={bundle.discussions.map((thread) => ({ thread }))}
      defaultSubjectSlug={detail.subject.slug}
    />
  );
}

export default function SubjectCommunityPage({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" />}>
      <CommunityContent params={params} />
    </Suspense>
  );
}
