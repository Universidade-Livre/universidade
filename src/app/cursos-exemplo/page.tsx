import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { getAllCourses } from "@/server/services/course.service";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Trilhas de Formação | Universidade Brasileira Livre",
  description:
    "Explore as trilhas de formação da Universidade Brasileira Livre por etapas, disciplinas, carga horária e pré-requisitos.",
};

async function CoursesExampleContent() {
  await connection();
  const courses = await getAllCourses();

  return <CoursesOverview courses={courses} />;
}

export default function CoursesExamplePage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CoursesExampleContent />
    </Suspense>
  );
}
