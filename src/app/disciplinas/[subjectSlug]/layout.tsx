import SubjectWorkspaceHeader from "@/features/learning/components/subject-hub/subject-workspace-header";
import { getSubjectDetailBySlugOrId } from "@/server/services/subject.service";
import {
  SubjectParams,
  SubjectParamsInput,
  subjectParamsSchema,
} from "@/shared/schemas/params.schema";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";

async function SubjectLayoutContent({
  children,
  params: rawParams,
}: {
  children: ReactNode;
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

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] w-full bg-background">
      <SubjectWorkspaceHeader
        subject={detail.subject}
        lessons={detail.lessons}
      />
      <div className="mx-auto w-full max-w-5xl px-5 py-7 sm:px-8 sm:py-9">
        {children}
      </div>
    </div>
  );
}

export default function SubjectLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<SubjectParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-3.5rem)]" />}>
      <SubjectLayoutContent params={params}>{children}</SubjectLayoutContent>
    </Suspense>
  );
}
