import type { Metadata } from "next";
import SubjectDetailLoading from "@/app/cursos/[subjectSlug]/loading";
import { SubjectDetailView } from "@/features/courses/components/subjects/subject-detail-view";
import { getRelatedSubjects } from "@/features/courses/lib/subject-catalog";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import {
  getSubjectCatalog,
  getSubjectDetailBySlugOrId,
} from "@/server/services/subject.service";
import {
  SubjectParams,
  SubjectParamsInput,
  subjectParamsSchema,
} from "@/shared/schemas/params.schema";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const generateMetadata = async ({
  params: rawParams,
}: {
  params: Promise<SubjectParamsInput>;
}): Promise<Metadata> => {
  const params = subjectParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    return {
      title: "Curso | Universidade Brasileira Livre",
    };
  }

  const detail = await getSubjectDetailBySlugOrId(params.data.subjectSlug);
  if (!detail) {
    return {
      title: "Curso | Universidade Brasileira Livre",
    };
  }

  return {
    title: `${detail.subject.name} | Cursos | UBL`,
    description:
      detail.subject.description ??
      `Veja a ementa, aulas, pré-requisitos e referências de ${detail.subject.name} na Universidade Brasileira Livre.`,
  };
};

async function CachedSubjectDetail({ subjectSlug }: { subjectSlug: string }) {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(
    CACHE_TAGS.subject,
    CACHE_TAGS.lesson,
    CACHE_TAGS.course,
    CACHE_TAGS.subjectBySlugOrId(subjectSlug),
  );

  const [detail, catalog] = await Promise.all([
    getSubjectDetailBySlugOrId(subjectSlug),
    getSubjectCatalog(),
  ]);

  if (!detail) {
    return null;
  }

  const relatedSubjects = getRelatedSubjects(detail.subject, catalog, 4);

  return (
    <SubjectDetailView
      subject={detail.subject}
      lessons={detail.lessons}
      relatedSubjects={relatedSubjects}
    />
  );
}

async function SubjectDetailContent({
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

  return <CachedSubjectDetail subjectSlug={subjectSlug} />;
}

export const SubjectPage = ({
  params,
}: {
  params: Promise<SubjectParamsInput>;
}) => {
  return (
    <Suspense fallback={<SubjectDetailLoading />}>
      <SubjectDetailContent params={params} />
    </Suspense>
  );
};

export default SubjectPage;
