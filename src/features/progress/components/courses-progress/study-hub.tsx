import { StudyHubCoursesGrid } from "@/features/progress/components/courses-progress/study-hub/study-hub-courses-grid";
import { StudyHubHeader } from "@/features/progress/components/courses-progress/study-hub/study-hub-header";
import { StudyHubRecentSubjects } from "@/features/progress/components/courses-progress/study-hub/study-hub-recent-subjects";
import type { StudyHubCourseItem } from "@/features/progress/lib/course-progress-summary";

interface StudyHubProps {
  courses: StudyHubCourseItem[];
}

export const StudyHub = ({ courses }: StudyHubProps) => (
  <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
    <StudyHubHeader />
    <StudyHubRecentSubjects />
    <StudyHubCoursesGrid courses={courses} />
  </div>
);

export default StudyHub;
