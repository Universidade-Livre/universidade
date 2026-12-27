import StudyHub from "@/features/progress/components/courses-progress/study-hub";
import { toStudyHubCourseItem } from "@/features/progress/lib/course-progress-summary";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { getAllCourses } from "@/server/services/course.service";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { Suspense } from "react";

async function CachedStudyHub() {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.course);

  const courses = await getAllCourses();
  return <StudyHub courses={courses.map(toStudyHubCourseItem)} />;
}

async function StudyHubContent() {
  await connection();
  return <CachedStudyHub />;
}

export const StudyHubPage = () => {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <StudyHubContent />
    </Suspense>
  );
};

export default StudyHubPage;
