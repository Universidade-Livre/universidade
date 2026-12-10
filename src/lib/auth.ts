import "server-only";

import { env } from "@/lib/env";
import { pgPool } from "@/lib/prisma";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  database: pgPool,
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: [env.BETTER_AUTH_URL],
  plugins: [nextCookies()],
});
