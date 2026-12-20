import "server-only";

import { env } from "@/shared/lib/env";
import { pgPool } from "@/server/db/client";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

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
  trustedOrigins: [env.BETTER_AUTH_URL],
  plugins: [nextCookies()],
});
