"use server";

import {
  completeAuthRedirect,
  enforceAuthRateLimit,
  getFormBoolean,
  getFormString,
  handleAuthError,
  validateAuthInput,
} from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { LoginInput, loginSchema } from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { headers } from "next/headers";

const RATE_LIMIT = {
  namespace: "action:auth:login:ip",
  limit: 5,
  windowInSeconds: 60,
} as const;

export const loginAction = async (
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> => {
  const requestHeaders = await headers();
  const rateLimitError = await enforceAuthRateLimit(requestHeaders, RATE_LIMIT);
  if (rateLimitError) {
    return rateLimitError;
  }

  const validation = validateAuthInput(loginSchema, {
    email: getFormString(formData, "email"),
    password: getFormString(formData, "password"),
    rememberMe: getFormBoolean(formData, "rememberMe"),
  });

  if (!validation.success) {
    return validation.state;
  }

  const body: LoginInput = validation.data;

  try {
    await auth.api.signInEmail({
      body,
      headers: requestHeaders,
    });
  } catch (error) {
    return handleAuthError(error, "login");
  }

  return completeAuthRedirect();
};
