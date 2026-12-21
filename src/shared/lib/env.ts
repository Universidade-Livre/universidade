import { z } from "zod";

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

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("postgresql://ubl:ubl@localhost:5433/ubl"),
  DATABASE_URL_POOLED: z.string().min(1).optional(),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  BETTER_AUTH_SECRET: z
    .string()
    .min(1)
    .default("ubl-test-secret-change-when-going-to-production"),
  RATE_LIMIT_STORE: z.enum(["memory", "postgres"]).default("memory"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL || undefined,
  DATABASE_URL_POOLED: process.env.DATABASE_URL_POOLED || undefined,
  BETTER_AUTH_URL: resolveBetterAuthUrl(),
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || undefined,
  RATE_LIMIT_STORE: process.env.RATE_LIMIT_STORE || undefined,
  NODE_ENV: process.env.NODE_ENV || undefined,
});
