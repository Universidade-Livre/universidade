import CourseProgressNavigation from "@/features/progress/components/courses-progress/course-progress/course-progress-navigation";
import SemesterProgress from "@/features/progress/components/courses-progress/semester-progress/semester-progress";
import SubjectProgressList from "@/features/progress/components/courses-progress/subject-progress/subject-progress-list";
import { Semester } from "@/shared/types/course/semester.interface";

interface CourseProgressProps {
  semester: Semester;
  semesters: Semester[];
}

export const CourseProgress = ({ semester, semesters }: CourseProgressProps) => {
  return (
    <div className="flex flex-col w-full space-y-8 mb-10">
      <div className="flex flex-col w-full items-center space-y-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-center">
          {semester.info.course.name}
        </h2>
        <CourseProgressNavigation
          activeSemesterNumber={semester.number}
          semesters={semesters}
        />
      </div>
      <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="space-y-6">
          <SemesterProgress semester={semester} />
          <SubjectProgressList subjects={semester.subjects} />
        </div>
      </div>
    </div>
  );
};

export default CourseProgress;
