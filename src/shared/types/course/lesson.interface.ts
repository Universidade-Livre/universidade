import { CourseInfo } from "@/shared/types/course-info/course-info.interface";
import { SemesterInfo } from "@/shared/types/course-info/semester-info.interface";
import { SubjectInfo } from "@/shared/types/course-info/subject-info.interface";

export interface Lesson {
  id: string;
  number: number;
  name: string;
  durationSeconds: number | null;
  embedUrl: string;
  info: {
    course: CourseInfo;
    semester: SemesterInfo;
    subject: SubjectInfo;
  };
}
