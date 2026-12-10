import { courses } from "@/app/(courses)/grade-curricular/page";
import CourseSelector from "@/features/courses/components/course-selector";
import CoursesHero from "@/features/courses/components/courses-hero";
import { ReactNode } from "react";

export const Layout = async ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-background text-white flex flex-col items-center space-y-4">
      <CoursesHero />
      <CourseSelector courses={courses} />
      {children}
    </div>
  );
};

export default Layout;
