import type { Metadata } from "next";
import BooksShelfPanel from "@/features/learning/components/panels/books-shelf-panel";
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
    return { title: "Bibliografia | UBL" };
  }
  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  return {
    title: detail
      ? `Bibliografia | ${detail.subject.name} | UBL`
      : "Bibliografia | UBL",
  };
};

async function BooksContent({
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
    <BooksShelfPanel
      entries={bundle.curatedBooks.map((book) => ({ book }))}
    />
  );
}

export default function SubjectBooksPage({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" />}>
      <BooksContent params={params} />
    </Suspense>
  );
}
