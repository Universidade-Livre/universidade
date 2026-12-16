import "server-only";

import type { CourseModel } from "@/server/models/course.model";
import type { SemesterModel } from "@/server/models/semester.model";
import type { SubjectBookModel } from "@/server/models/subject-book.model";

export interface SubjectTrackModel {
  number: number;
  semester: Pick<SemesterModel, "id" | "number"> & {
    course: Pick<CourseModel, "slug" | "name" | "alternativeName">;
  };
}

export interface SubjectModel {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string | null;
  number: number;
  lessonsCount: number;
  lessonsDurationSeconds: number;
  firstLessonId: string | null;
  books: SubjectBookModel[];
  prerequisites: Array<Pick<SubjectModel, "id" | "slug" | "name" | "number">>;
  tracks: SubjectTrackModel[];
}
