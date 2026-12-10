import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const isProd = process.env.NODE_ENV === "production";
const isBuildPhase =
  process.env.NEXT_PHASE === "phase-production-build" ||
  process.env.SKIP_ENV_VALIDATION === "true";

const resolveBetterAuthUrl = (): string | undefined => {
  if (process.env.BETTER_AUTH_URL) {
    return process.env.BETTER_AUTH_URL;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return undefined;
};

export const env = createEnv({
  server: {
    POSTGRES_HOST: isProd
      ? z.string().min(1)
      : z.string().min(1).default("localhost"),
    POSTGRES_PORT: isProd
      ? z.coerce.number().int().positive()
      : z.coerce.number().int().positive().default(5432),
    POSTGRES_DB: isProd
      ? z.string().min(1)
      : z.string().min(1).default("ubl"),
    POSTGRES_USER: isProd
      ? z.string().min(1)
      : z.string().min(1).default("ubl"),
    POSTGRES_PASSWORD: isProd
      ? z.string().min(1)
      : z.string().min(1).default("ubl-dev-password-change-in-production"),
    BETTER_AUTH_URL: isProd
      ? z.url()
      : z.url().default("http://localhost:3000"),
    BETTER_AUTH_SECRET: isProd
      ? z.string().min(32)
      : z.string().min(32).default("ubl-dev-secret-change-me-in-production-32-chars"),
    RATE_LIMIT_STORE: z.enum(["memory", "postgres"]).default("memory"),
  },
  client: {},
  shared: {
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  },
  runtimeEnv: {
    POSTGRES_HOST: process.env.POSTGRES_HOST,
    POSTGRES_PORT: process.env.POSTGRES_PORT,
    POSTGRES_DB: process.env.POSTGRES_DB,
    POSTGRES_USER: process.env.POSTGRES_USER,
    POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD,
    BETTER_AUTH_URL: resolveBetterAuthUrl(),
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    RATE_LIMIT_STORE: process.env.RATE_LIMIT_STORE,
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
  skipValidation: isBuildPhase,
});
