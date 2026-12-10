import type { Contract } from "../../../../src/server/db/contract.d";
import contractJson from "../../../../src/server/db/contract.json" with { type: "json" };
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import "dotenv/config";

const connectionString =
  process.env.DATABASE_URL || "postgresql://ubl:ubl@localhost:5433/ubl";

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url: connectionString,
});
