import "server-only";

import type { Models } from "@/server/db/contract.d";
import type { CourseSummaryModel } from "@/server/models/course.model";
import type { SubjectModel } from "@/server/models/subject.model";
import type { Scalars } from "@prisma/orm-postgres/family-contract/types";

export type SemesterScalars = Scalars<Models.public_Semester>;

export interface SemesterModel extends Pick<SemesterScalars, "id" | "number"> {
  course: CourseSummaryModel;
  subjects: SubjectModel[];
}
