import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { getAllCourses } from "@/server/services/course.service";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Grade Curricular | Universidade Brasileira Livre",
  description:
    "Explore as trilhas de formação da Universidade Brasileira Livre por etapas, disciplinas, carga horária e pré-requisitos.",
};

async function CoursesContent() {
  await connection();
  const courses = await getAllCourses();

  return <CoursesOverview courses={courses} headingLevel="h2" />;
}

export const CoursesPage = () => {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CoursesContent />
    </Suspense>
  );
};

export default CoursesPage;
