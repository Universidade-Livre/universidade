import StudyHub from "@/features/progress/components/courses-progress/study-hub";
import { getAllCourses } from "@/server/services/course.service";
import { connection } from "next/server";
import { Suspense } from "react";

async function StudyHubContent() {
  await connection();
  const courses = await getAllCourses();

  return <StudyHub courses={courses} />;
}

export const StudyHubPage = () => {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <StudyHubContent />
    </Suspense>
  );
};

export default StudyHubPage;
