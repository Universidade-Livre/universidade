import "server-only";

import { pgPool } from "@/server/db/client";
import { env } from "@/shared/lib/env";
import { SITE_URL } from "@/shared/lib/site";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { cache } from "react";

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

const isLocalhostOrigin = (origin: string): boolean => {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

const betterAuthOrigin = toOrigin(env.BETTER_AUTH_URL);
const isProduction = env.NODE_ENV === "production";
const isLocalhostRuntime = betterAuthOrigin
  ? isLocalhostOrigin(betterAuthOrigin)
  : false;
const isSecureOrigin = env.BETTER_AUTH_URL.startsWith("https://");

const trustedOrigins = Array.from(
  new Set(
    [
      betterAuthOrigin,
      toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      toOrigin(process.env.VERCEL_URL),
      ...CUSTOM_TRUSTED_ORIGINS,
    ].filter((origin): origin is string => {
      if (origin === null) {
        return false;
      }
      if (isProduction && !isLocalhostRuntime && isLocalhostOrigin(origin)) {
        return false;
      }
      return true;
    }),
  ),
);

const ipAddressHeaders =
  process.env.TRUST_CLOUDFLARE_PROXY === "true"
    ? ["cf-connecting-ip", "x-vercel-forwarded-for", "x-real-ip"]
    : ["x-vercel-forwarded-for", "x-real-ip"];

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: pgPool,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 10 },
      "/sign-up/email": { window: 300, max: 5 },
    },
  },
  advanced: {
    useSecureCookies: isSecureOrigin,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: isSecureOrigin,
    },
    ipAddress: {
      ipAddressHeaders,
    },
  },
  session: {
    // Encrypted cookie cache with short TTL limits revocation window while avoiding DB hit per request.
    cookieCache: {
      enabled: true,
      maxAge: 60,
      strategy: "jwe",
    },
  },
  trustedOrigins,
  plugins: [nextCookies()],
});

export const getServerSession = cache(async () =>
  auth.api.getSession({
    headers: await headers(),
  }),
);
