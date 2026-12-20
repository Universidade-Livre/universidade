import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { getAllCourses } from "@/server/services/course.service";

// Keep force-dynamic so Docker/CI builds succeed without a live DB;
// data is served from the 30-day server cache (L1 memory + L2 Next.js Data Cache).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Grade Curricular | Universidade Brasileira Livre",
  description:
    "Explore as trilhas de formação da Universidade Brasileira Livre por etapas, disciplinas, carga horária e pré-requisitos.",
};

export const CoursesPage = async () => {
  const courses = await getAllCourses();

  return <CoursesOverview courses={courses} headingLevel="h2" />;
};

export default CoursesPage;
