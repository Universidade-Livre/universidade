import "server-only";

import { env } from "@/shared/lib/env";
import { SITE_URL } from "@/shared/lib/site";
import { pgPool } from "@/server/db/client";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

const CUSTOM_TRUSTED_ORIGINS = [SITE_URL] as const;

const trustedOrigins = Array.from(
  new Set([new URL(env.BETTER_AUTH_URL).origin, ...CUSTOM_TRUSTED_ORIGINS]),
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
