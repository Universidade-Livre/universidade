import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { getAllCourses } from "@/server/services/course.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trilhas de Formação | Universidade Brasileira Livre",
  description:
    "Explore as trilhas de formação da Universidade Brasileira Livre por etapas, disciplinas, carga horária e pré-requisitos.",
};

export default async function CoursesExamplePage() {
  const courses = await getAllCourses();

  return <CoursesOverview courses={courses} />;
}
