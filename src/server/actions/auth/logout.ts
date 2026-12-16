"use server";

import { completeAuthRedirect } from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { rateLimit, rateLimitIdentifier } from "@/server/security/rate-limit";
import { headers } from "next/headers";

const RATE_LIMIT = {
  limit: 5,
  windowInSeconds: 60,
} as const;

export const logoutAction = async (): Promise<never> => {
  const requestHeaders = await headers();
  const ratelimit = await rateLimit({
    namespace: "action:auth:logout:ip",
    identifier: rateLimitIdentifier(requestHeaders),
    ...RATE_LIMIT,
  });

  try {
    if (ratelimit.allowed) {
      await auth.api.signOut({
        headers: requestHeaders,
      });
    }
  } catch (error) {
    console.error("[auth:logout] Sign-out error:", error);
  }

  return completeAuthRedirect();
};
