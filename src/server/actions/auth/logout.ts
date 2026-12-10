"use server";

import { completeAuthRedirect } from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { rateLimit, rateLimitIdentifier } from "@/server/security/rate-limit";
import { headers } from "next/headers";

const RATE_LIMIT = {
  limit: 5,
  windowInSeconds: 60,
} as const;

export const logoutAction = async () => {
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
  } finally {
    completeAuthRedirect();
  }
};
