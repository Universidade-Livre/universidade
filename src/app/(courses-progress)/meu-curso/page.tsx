import type { Metadata } from "next";
import MyCoursesWorkspace from "@/features/progress/components/workspace/my-courses-workspace";
import { getAllCourses } from "@/server/services/course.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Meu Curso | Universidade Brasileira Livre",
  description:
    "Acompanhe o progresso completo de cada curso da Universidade Brasileira Livre em uma visão unificada.",
};

export const MyCoursesPage = async () => {
  const courses = await getAllCourses();

  return <MyCoursesWorkspace courses={courses} />;
};

export default MyCoursesPage;
