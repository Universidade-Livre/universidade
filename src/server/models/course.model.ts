import "server-only";

import type { Models } from "@/server/db/contract.d";
import type { SemesterModel } from "@/server/models/semester.model";
import type { Scalars } from "@prisma/orm-postgres/family-contract/types";

export type CourseScalars = Scalars<Models.public_Course>;

export type CourseSummaryModel = Pick<
  CourseScalars,
  "slug" | "name" | "alternativeName"
>;

export interface CourseModel
  extends Pick<
    CourseScalars,
    "id" | "slug" | "name" | "alternativeName" | "description"
  > {
  semesters: SemesterModel[];
}
