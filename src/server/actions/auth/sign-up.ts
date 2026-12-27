"use server";

import {
  enforceAuthRateLimit,
  handleAuthError,
  resolveAuthSuccess,
  validateAuthInput,
} from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { hashRateLimitKey } from "@/server/security/rate-limit";
import { routes } from "@/shared/lib/routes";
import {
  sanitizeInternalRedirect,
  signUpActionPayloadSchema,
  SignUpInput,
} from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { headers } from "next/headers";

export type SignUpActionPayload = SignUpInput & {
  redirectTo?: string;
};

const IP_RATE_LIMIT = {
  namespace: "action:auth:sign-up:ip",
  limit: 5,
  windowInSeconds: 300,
} as const;

const EMAIL_RATE_LIMIT = {
  namespace: "action:auth:sign-up:email",
  limit: 3,
  windowInSeconds: 300,
} as const;

export const signUpAction = async (
  _prevState: AuthActionState,
  rawInput: SignUpActionPayload,
): Promise<AuthActionState> => {
  const requestHeaders = await headers();
  const ipRateLimitError = await enforceAuthRateLimit(
    requestHeaders,
    IP_RATE_LIMIT,
  );
  if (ipRateLimitError) {
    return ipRateLimitError;
  }

  const validation = validateAuthInput(signUpActionPayloadSchema, rawInput);
  if (!validation.success) {
    return validation.state;
  }

  const { name, email, password, redirectTo } = validation.data;
  const emailRateLimitError = await enforceAuthRateLimit(
    requestHeaders,
    EMAIL_RATE_LIMIT,
    hashRateLimitKey(email),
  );
  if (emailRateLimitError) {
    return emailRateLimitError;
  }

  try {
    await auth.api.signUpEmail({
      body: { name, email, password, rememberMe: false },
      headers: requestHeaders,
    });
  } catch (error) {
    return handleAuthError(error, "sign-up");
  }

  return resolveAuthSuccess(sanitizeInternalRedirect(redirectTo) ?? routes.home());
};