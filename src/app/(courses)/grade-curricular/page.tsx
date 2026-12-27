import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import CourseSkeleton from "@/features/courses/components/course/course-skeleton";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { getAllCourses } from "@/server/services/course.service";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Grade Curricular | Universidade Brasileira Livre",
  description:
    "Explore as trilhas de formação da Universidade Brasileira Livre por etapas, disciplinas, carga horária e pré-requisitos.",
};

async function CachedCoursesOverview() {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.course);

  const courses = await getAllCourses();
  return <CoursesOverview courses={courses} headingLevel="h2" />;
}

async function CoursesContent() {
  await connection();
  return <CachedCoursesOverview />;
}

export const CoursesPage = () => {
  return (
    <Suspense fallback={<CourseSkeleton />}>
      <CoursesContent />
    </Suspense>
  );
};

export default CoursesPage;
