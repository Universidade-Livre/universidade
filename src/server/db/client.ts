import "server-only";

import { env } from "@/shared/lib/env";
import type { Contract } from "@/server/db/contract.d";
import contractJson from "@/server/db/contract.json" with { type: "json" };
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
    connectionString: `postgresql://${env.POSTGRES_USER}:${env.POSTGRES_PASSWORD}@${env.POSTGRES_HOST}:${env.POSTGRES_PORT}/${env.POSTGRES_DB}`,
  });

export const contract = contractFromJson<Contract>(contractJson);

const createDb = () => postgres({ contract, pg: pgPool });

export const db = globalForPrisma.db || createDb();

if (env.NODE_ENV !== "production") {
  globalForPrisma.pgPool = pgPool;
  globalForPrisma.db = db;
}
