import type { Contract } from "../../../../src/server/db/contract.d";
import contractJson from "../../../../src/server/db/contract.json" with { type: "json" };
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import "dotenv/config";

const { POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD } =
  process.env;

const connectionString =
  POSTGRES_HOST && POSTGRES_PORT && POSTGRES_DB && POSTGRES_USER && POSTGRES_PASSWORD
    ? `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}`
    : undefined;

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  ...(connectionString ? { url: connectionString } : {}),
});
