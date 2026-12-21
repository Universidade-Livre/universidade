import "server-only";

import type { Models } from "@/server/db/contract.d";
import type { Scalars } from "@prisma/orm-postgres/components/runtime";

type SubjectBookScalars = Scalars<Models.public_SubjectBook>;

export type SubjectBookModel = Pick<SubjectBookScalars, "id" | "name" | "url">;
