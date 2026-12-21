import "server-only";

import type { Models } from "@/server/db/contract.d";
import type { CourseSummaryModel } from "@/server/models/course.model";
import type { SemesterScalars } from "@/server/models/semester.model";
import type { SubjectBookModel } from "@/server/models/subject-book.model";
import type { Scalars } from "@prisma/orm-postgres/family-contract/types";

export type SubjectScalars = Scalars<Models.public_Subject>;
type SemesterSubjectScalars = Scalars<Models.public_SemesterSubject>;

export interface SubjectTrackModel {
  number: SemesterSubjectScalars["number"];
  semester: Pick<SemesterScalars, "id" | "number"> & {
    course: CourseSummaryModel;
  };
}

export interface SubjectModel
  extends Pick<
    SubjectScalars,
    | "id"
    | "slug"
    | "name"
    | "description"
    | "category"
    | "lessonsCount"
    | "lessonsDurationSeconds"
    | "firstLessonId"
  > {
  number: SemesterSubjectScalars["number"];
  books: SubjectBookModel[];
  prerequisites: Array<Pick<SubjectModel, "id" | "slug" | "name" | "number">>;
  tracks: SubjectTrackModel[];
}
