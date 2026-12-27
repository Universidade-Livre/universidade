import type { Metadata } from "next";
import SubjectsCatalogLoading from "@/app/cursos/loading";
import { CatalogHeroBanner } from "@/features/courses/components/subjects/catalog-visual-banners";
import { SubjectCatalog } from "@/features/courses/components/subjects/subject-catalog";
import { toCourseTrackCardItem } from "@/features/courses/lib/catalog";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { getAllCourses } from "@/server/services/course.service";
import { getSubjectCatalog } from "@/server/services/subject.service";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Compass } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Cursos | Universidade Brasileira Livre",
  description:
    "Explore livremente todos os cursos, trilhas de formação e especializações gratuitas da Universidade Brasileira Livre.",
};

async function CachedSubjectsCatalog() {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.subject, CACHE_TAGS.course);

  const [subjects, courses] = await Promise.all([
    getSubjectCatalog(),
    getAllCourses(),
  ]);

  if (subjects.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={<Compass />}
          title="Nenhum curso encontrado no catálogo"
          description="Execute pnpm setup para aplicar o contrato e popular o banco de dados local."
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col bg-background">
      <CatalogHeroBanner totalSubjects={subjects.length} />
      <SubjectCatalog
        subjects={subjects}
        courses={courses.map(toCourseTrackCardItem)}
      />
    </div>
  );
}

async function SubjectsCatalogContent() {
  await connection();
  return <CachedSubjectsCatalog />;
}

export default function SubjectsPage() {
  return (
    <Suspense fallback={<SubjectsCatalogLoading />}>
      <SubjectsCatalogContent />
    </Suspense>
  );
}
