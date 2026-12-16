import { CourseInfo } from "@/shared/types/course-info/course-info.interface";
import { SemesterInfo } from "@/shared/types/course-info/semester-info.interface";
import { SubjectBook } from "@/shared/types/course/subject-book.interface";

interface SubjectTrackInfo {
  course: CourseInfo;
  semester: SemesterInfo;
  number: number;
}

export interface Subject {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string | null;
  number: number;
  lessons: number;
  lessonsDurationSeconds: number;
  firstLessonId: string | null;
  books: SubjectBook[];
  prerequisites: Array<Pick<Subject, "id" | "slug" | "name" | "number">>;
  tracks: SubjectTrackInfo[];
}
