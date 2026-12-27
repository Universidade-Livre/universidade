import type { Metadata } from "next";
import SubjectProgress from "@/features/progress/components/subject-progress/subject-progress";
import SubjectProgressSkeleton from "@/features/progress/components/subject-progress/subject-progress-skeleton";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { getLessonStudyContextById } from "@/server/services/lesson.service";
import {
  LessonParams,
  LessonParamsInput,
  lessonParamsSchema,
} from "@/shared/schemas/params.schema";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const generateMetadata = async ({
  params: rawParams,
}: {
  params: Promise<LessonParamsInput>;
}): Promise<Metadata> => {
  const params = lessonParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    return {
      title: "Aula | Universidade Brasileira Livre",
    };
  }

  const context = await getLessonStudyContextById(params.data.lessonId);
  if (!context) {
    return {
      title: "Aula | Universidade Brasileira Livre",
    };
  }

  return {
    title: `${context.currentLesson.name} | ${context.subject.name} | UBL`,
    description: `Assista à aula ${context.currentLesson.number} de ${context.subject.name} na Universidade Brasileira Livre.`,
  };
};

async function CachedLessonStudy({ lessonId }: { lessonId: string }) {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(
    CACHE_TAGS.subject,
    CACHE_TAGS.lesson,
    CACHE_TAGS.course,
    CACHE_TAGS.lessonById(lessonId),
  );

  const context = await getLessonStudyContextById(lessonId);
  if (!context) {
    return null;
  }

  return (
    <div className="flex min-h-[calc(100dvh-var(--header-offset))] w-full flex-col bg-background lg:h-[calc(100dvh-var(--header-offset))] lg:overflow-hidden">
      <SubjectProgress
        subject={context.subject}
        lessons={context.lessons}
        currentLesson={context.currentLesson}
      />
    </div>
  );
}

async function LessonContent({
  params: rawParams,
}: {
  params: Promise<LessonParamsInput>;
}) {
  const params = lessonParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { lessonId }: LessonParams = params.data;
  const context = await getLessonStudyContextById(lessonId);
  if (!context) {
    notFound();
  }

  return <CachedLessonStudy lessonId={lessonId} />;
}

export const LessonPage = ({
  params,
}: {
  params: Promise<LessonParamsInput>;
}) => {
  return (
    <Suspense fallback={<SubjectProgressSkeleton />}>
      <LessonContent params={params} />
    </Suspense>
  );
};

export default LessonPage;
