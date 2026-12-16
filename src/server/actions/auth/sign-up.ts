"use server";

import {
  enforceAuthRateLimit,
  handleAuthError,
  resolveAuthSuccess,
  validateAuthInput,
} from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { SignUpInput, signUpSchema } from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { headers } from "next/headers";

export type SignUpActionPayload = SignUpInput & {
  redirectTo?: string;
};

const RATE_LIMIT = {
  namespace: "action:auth:sign-up:ip",
  limit: 5,
  windowInSeconds: 300,
} as const;

export const signUpAction = async (
  _prevState: AuthActionState,
  rawInput: SignUpActionPayload,
): Promise<AuthActionState> => {
  const validation = validateAuthInput(signUpSchema, rawInput);
  if (!validation.success) {
    return validation.state;
  }

  const requestHeaders = await headers();
  const rateLimitError = await enforceAuthRateLimit(requestHeaders, RATE_LIMIT);
  if (rateLimitError) {
    return rateLimitError;
  }

  const { name, email, password } = validation.data;

  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
      headers: requestHeaders,
    });
  } catch (error) {
    return handleAuthError(error, "sign-up");
  }

  return resolveAuthSuccess(rawInput.redirectTo);
};