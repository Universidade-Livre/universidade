import StudyHub from "@/features/progress/components/courses-progress/study-hub";
import { auth } from "@/server/auth/auth";
import { getAllCourses } from "@/server/services/course.service";
import { headers } from "next/headers";

export const StudyHubPage = async () => {
  const requestHeaders = await headers();
  const [courses, session] = await Promise.all([
    getAllCourses(),
    auth.api.getSession({
      headers: requestHeaders,
    }),
  ]);

  const user = session?.user ?? null;

  return (
    <StudyHub
      courses={courses}
      userName={user?.name?.trim() ?? null}
      isAuthenticated={Boolean(user)}
    />
  );
};

export default StudyHubPage;
