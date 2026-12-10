import { CourseInfo } from "@/shared/types/course-info/course-info.interface";
import { SemesterInfo } from "@/shared/types/course-info/semester-info.interface";
import { SubjectBook } from "@/shared/types/course/subject-book.interface";

export interface Subject {
  id: string;
  name: string;
  number: number;
  lessons: number;
  lessonsDurationSeconds: number;
  books: SubjectBook[];
  prerequisites: Array<Pick<Subject, "id" | "name" | "number">>;
  info: {
    course: CourseInfo;
    semester: SemesterInfo;
  };
}
