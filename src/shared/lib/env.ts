import "server-only";

import { z } from "zod";

export const DEFAULT_DEV_AUTH_SECRET =
  "ubl-test-secret-change-when-going-to-production";
const MIN_AUTH_SECRET_LENGTH = 32;

const resolveBetterAuthUrl = (): string => {
  if (process.env.BETTER_AUTH_URL) {
    return process.env.BETTER_AUTH_URL;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
};

const isLocalhostUrl = (url: string): boolean => {
  try {
    const { hostname } = new URL(url);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

const envSchema = z
  .object({
    DATABASE_URL: z
      .string()
      .min(1)
      .default("postgresql://ubl:ubl@localhost:5433/ubl"),
    DATABASE_URL_POOLED: z.string().min(1).optional(),
    BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
    BETTER_AUTH_SECRET: z.string().min(1).default(DEFAULT_DEV_AUTH_SECRET),
    RATE_LIMIT_STORE: z.enum(["memory", "postgres"]).default("memory"),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  })
  .superRefine((data, ctx) => {
    const isProdRuntime =
      data.NODE_ENV === "production" &&
      process.env.NEXT_PHASE !== "phase-production-build";

    if (!isProdRuntime || isLocalhostUrl(data.BETTER_AUTH_URL)) {
      return;
    }

    if (
      data.BETTER_AUTH_SECRET === DEFAULT_DEV_AUTH_SECRET ||
      data.BETTER_AUTH_SECRET.length < MIN_AUTH_SECRET_LENGTH
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["BETTER_AUTH_SECRET"],
        message: `BETTER_AUTH_SECRET must be set to a strong secret (>= ${MIN_AUTH_SECRET_LENGTH} chars) in production.`,
      });
    }
  });

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL || undefined,
  DATABASE_URL_POOLED: process.env.DATABASE_URL_POOLED || undefined,
  BETTER_AUTH_URL: resolveBetterAuthUrl(),
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || undefined,
  RATE_LIMIT_STORE: process.env.RATE_LIMIT_STORE || undefined,
  NODE_ENV: process.env.NODE_ENV || undefined,
});
