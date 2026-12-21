import "server-only";

import type { Models } from "@/server/db/contract.d";
import type { Scalars } from "@prisma/orm-postgres/components/runtime";

type LessonScalars = Scalars<Models.public_Lesson>;

export type LessonModel = Pick<
  LessonScalars,
  "id" | "subjectId" | "number" | "name" | "durationSeconds" | "embedUrl"
>;
