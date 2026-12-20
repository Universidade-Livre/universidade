import "server-only";

import { env } from "@/shared/lib/env";
import type { Contract } from "@/server/db/contract.d";
import contractJson from "@/server/db/contract.json" with { type: "json" };
import { lints } from "@prisma/orm-postgres/family-runtime";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  pgPool?: Pool;
  db?: ReturnType<typeof createDb>;
};

export const pgPool =
  globalForPrisma.pgPool ||
  new Pool({
    connectionString: env.DATABASE_URL_POOLED ?? env.DATABASE_URL,
  });

export const contract = contractFromJson<Contract>(contractJson);

const isProduction = env.NODE_ENV === "production";

const createDb = () =>
  postgres({
    contract,
    pg: pgPool,
    mode: isProduction ? "strict" : "permissive",
    middleware: isProduction
      ? []
      : [
          lints({
            severities: {
              deleteWithoutWhere: "error",
              updateWithoutWhere: "error",
              readOnlyMutation: "error",
              selectStar: "warn",
              noLimit: "warn",
            },
          }),
        ],
  });

export const db = globalForPrisma.db || createDb();

if (!isProduction) {
  globalForPrisma.pgPool = pgPool;
  globalForPrisma.db = db;
}
