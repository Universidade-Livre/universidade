"use server";

import {
  enforceAuthRateLimit,
  handleAuthError,
  resolveAuthSuccess,
  validateAuthInput,
} from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { routes } from "@/shared/lib/routes";
import { LoginInput, loginSchema } from "@/shared/schemas/auth.schema";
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

const sanitizeDestination = (redirectTo?: string): string | undefined => {
  if (
    redirectTo &&
    redirectTo.startsWith("/") &&
    !redirectTo.startsWith("//") &&
    !redirectTo.startsWith("/\\")
  ) {
    return redirectTo;
  }

  return routes.home();
};

export const loginAction = async (
  _prevState: AuthActionState,
  rawInput: LoginActionPayload,
): Promise<AuthActionState> => {
  const validation = validateAuthInput(loginSchema, rawInput);
  if (!validation.success) {
    return validation.state;
  }

  const requestHeaders = await headers();
  const rateLimitError = await enforceAuthRateLimit(
    requestHeaders,
    IP_RATE_LIMIT,
  );
  if (rateLimitError) {
    return rateLimitError;
  }

  try {
    await auth.api.signInEmail({
      body: validation.data,
      headers: requestHeaders,
    });
  } catch (error) {
    return handleAuthError(error, "login");
  }

  return resolveAuthSuccess(sanitizeDestination(rawInput.redirectTo));
};