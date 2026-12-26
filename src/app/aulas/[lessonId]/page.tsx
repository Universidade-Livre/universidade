import type { Metadata } from "next";
import SubjectProgress from "@/features/progress/components/subject-progress/subject-progress";
import { getLessonStudyContextById } from "@/server/services/lesson.service";
import {
  LessonParams,
  LessonParamsInput,
  lessonParamsSchema,
} from "@/shared/schemas/params.schema";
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

export const LessonPage = ({
  params,
}: {
  params: Promise<LessonParamsInput>;
}) => {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-var(--header-offset))]" />}>
      <LessonContent params={params} />
    </Suspense>
  );
};

export default LessonPage;
