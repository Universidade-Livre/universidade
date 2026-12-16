import type { Metadata } from "next";
import { CoursesOverview } from "@/features/courses/components/catalog/courses-overview";
import { auth } from "@/server/auth/auth";
import { getAllCourses } from "@/server/services/course.service";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Grade Curricular | Universidade Brasileira Livre",
  description:
    "Explore as trilhas de formação da Universidade Brasileira Livre por etapas, disciplinas, carga horária e pré-requisitos.",
};

export const CoursesPage = async () => {
  const requestHeaders = await headers();
  const [courses, session] = await Promise.all([
    getAllCourses(),
    auth.api.getSession({ headers: requestHeaders }),
  ]);

  return (
    <CoursesOverview
      courses={courses}
      headingLevel="h2"
      isAuthenticated={Boolean(session?.user)}
    />
  );
};

export default CoursesPage;
