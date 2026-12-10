import "dotenv/config";
import { defineConfig as ormConfig, postgres18, postgresDriver } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

const connection =
  process.env.DATABASE_URL || "postgresql://ubl:ubl@localhost:5432/ubl";

export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: "./src/server/db/contract.prisma",
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    db: { connection },
  }),
});
