"use server";

import {
  completeAuthRedirect,
  enforceAuthRateLimit,
  getFormString,
  handleAuthError,
  validateAuthInput,
} from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { SignUpInput, signUpSchema } from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { headers } from "next/headers";

const RATE_LIMIT = {
  namespace: "action:auth:sign-up:ip",
  limit: 5,
  windowInSeconds: 300,
} as const;

export const signUpAction = async (
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> => {
  const requestHeaders = await headers();
  const rateLimitError = await enforceAuthRateLimit(requestHeaders, RATE_LIMIT);
  if (rateLimitError) {
    return rateLimitError;
  }

  const validation = validateAuthInput(signUpSchema, {
    name: getFormString(formData, "name"),
    email: getFormString(formData, "email"),
    password: getFormString(formData, "password"),
    confirmPassword: getFormString(formData, "confirmPassword"),
  });

  if (!validation.success) {
    return validation.state;
  }

  const { name, email, password }: SignUpInput = validation.data;

  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
      headers: requestHeaders,
    });
  } catch (error) {
    return handleAuthError(error, "sign-up");
  }

  return completeAuthRedirect();
};
