import "server-only";

import type { Models } from "@/server/db/contract.d";
import type { Scalars } from "@prisma/orm-postgres/family-contract/types";

type SubjectBookScalars = Scalars<Models.public_SubjectBook>;

export type SubjectBookModel = Pick<SubjectBookScalars, "id" | "name" | "url">;
