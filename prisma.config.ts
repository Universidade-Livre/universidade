import "dotenv/config";
import { defineConfig as ormConfig, postgres18, postgresDriver } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

const { POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD } = process.env;
const connection =
  POSTGRES_HOST && POSTGRES_PORT && POSTGRES_DB && POSTGRES_USER && POSTGRES_PASSWORD
    ? `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}`
    : undefined;

export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: "./src/server/db/contract.prisma",
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    ...(connection ? { db: { connection } } : {}),
  }),
});
