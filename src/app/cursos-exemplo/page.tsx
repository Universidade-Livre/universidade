import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { getAllCourses } from "@/server/services/course.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explorar Cursos | Universidade Brasileira Livre",
  description:
    "Visão geral das graduações abertas da Universidade Brasileira Livre, com grades curriculares, carga horária e explorador de disciplinas.",
};

export default async function CoursesExamplePage() {
  const courses = await getAllCourses();

  return <CoursesOverview courses={courses} />;
}
