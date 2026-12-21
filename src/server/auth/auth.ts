import "server-only";

import { env } from "@/shared/lib/env";
import { SITE_URL } from "@/shared/lib/site";
import { pgPool } from "@/server/db/client";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

const CUSTOM_TRUSTED_ORIGINS = [SITE_URL] as const;

const toOrigin = (value?: string): string | null => {
  if (!value) {
    return null;
  }
  try {
    const withProtocol = /^https?:\/\//.test(value) ? value : `https://${value}`;
    return new URL(withProtocol).origin;
  } catch {
    return null;
  }
};

const trustedOrigins = Array.from(
  new Set(
    [
      toOrigin(env.BETTER_AUTH_URL),
      toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      toOrigin(process.env.VERCEL_URL),
      ...CUSTOM_TRUSTED_ORIGINS,
    ].filter((origin): origin is string => origin !== null),
  ),
);

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  database: pgPool,
  emailAndPassword: {
    enabled: true,
  },
  session: {
    // Signed cookie cache avoids a Postgres session lookup on every navigation/tRPC call.
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  trustedOrigins,
  plugins: [nextCookies()],
});
