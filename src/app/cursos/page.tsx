import type { Metadata } from "next";
import SubjectsCatalogLoading from "@/app/cursos/loading";
import { SubjectCatalog } from "@/features/courses/components/subjects/subject-catalog";
import { getAllCourses } from "@/server/services/course.service";
import { getSubjectCatalog } from "@/server/services/subject.service";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Cursos | Universidade Brasileira Livre",
  description:
    "Explore livremente todos os cursos, trilhas de formação e especializações gratuitas da Universidade Brasileira Livre.",
};

async function SubjectsCatalogContent() {
  await connection();
  const [subjects, courses] = await Promise.all([
    getSubjectCatalog(),
    getAllCourses(),
  ]);

  return <SubjectCatalog subjects={subjects} courses={courses} />;
}

export default function SubjectsPage() {
  return (
    <Suspense fallback={<SubjectsCatalogLoading />}>
      <SubjectsCatalogContent />
    </Suspense>
  );
}
