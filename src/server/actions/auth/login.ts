"use server";

import {
  enforceAuthRateLimit,
  handleAuthError,
  resolveAuthSuccess,
  validateAuthInput,
} from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import {
  hashRateLimitKey,
  rateLimitIdentifier,
  resetRateLimit,
} from "@/server/security/rate-limit";
import { routes } from "@/shared/lib/routes";
import {
  loginActionPayloadSchema,
  LoginInput,
  sanitizeInternalRedirect,
} from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { headers } from "next/headers";

export type LoginActionPayload = LoginInput & {
  redirectTo?: string;
};

const IP_RATE_LIMIT = {
  namespace: "action:auth:login:ip",
  limit: 20,
  windowInSeconds: 60,
} as const;

const IP_ACCOUNT_FAILURE_LIMIT = {
  namespace: "action:auth:login:ip-account",
  limit: 5,
  windowInSeconds: 300,
} as const;

export const loginAction = async (
  _prevState: AuthActionState,
  rawInput: LoginActionPayload,
): Promise<AuthActionState> => {
  const requestHeaders = await headers();
  const clientIp = rateLimitIdentifier(requestHeaders);

  const ipRateLimitError = await enforceAuthRateLimit(
    requestHeaders,
    IP_RATE_LIMIT,
    clientIp,
  );
  if (ipRateLimitError) {
    return ipRateLimitError;
  }

  const validation = validateAuthInput(loginActionPayloadSchema, rawInput);
  if (!validation.success) {
    return validation.state;
  }

  const { email, password, rememberMe, redirectTo } = validation.data;
  const emailHash = hashRateLimitKey(email);
  const ipAccountKey = `${clientIp}:${emailHash}`;

  // Consume before verifying credentials to eliminate TOCTOU races under concurrent bursts.
  const ipAccountLimitError = await enforceAuthRateLimit(
    requestHeaders,
    IP_ACCOUNT_FAILURE_LIMIT,
    ipAccountKey,
  );
  if (ipAccountLimitError) {
    return ipAccountLimitError;
  }

  try {
    await auth.api.signInEmail({
      body: { email, password, rememberMe },
      headers: requestHeaders,
    });
  } catch (error) {
    return handleAuthError(error, "login");
  }

  await resetRateLimit({
    ...IP_ACCOUNT_FAILURE_LIMIT,
    identifier: ipAccountKey,
  });

  return resolveAuthSuccess(sanitizeInternalRedirect(redirectTo) ?? routes.home());
};
