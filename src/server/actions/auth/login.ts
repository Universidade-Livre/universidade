"use server";

import {
  AuthActionState,
  completeAuthRedirect,
  emailFieldSchema,
  enforceAuthRateLimit,
  parseAuthFormData,
  passwordFieldSchema,
} from "@/server/actions/auth/shared";
import { auth } from "@/server/auth/auth";
import { headers } from "next/headers";
import { z } from "zod";

const RATE_LIMIT = {
  namespace: "action:auth:login:ip",
  limit: 5,
  windowInSeconds: 60,
} as const;

const formSchema = z.object({
  email: emailFieldSchema,
  password: passwordFieldSchema("A senha"),
  rememberMe: z.preprocess((value) => value === "true", z.boolean()),
});

export const loginAction = async (
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> => {
  const requestHeaders = await headers();
  const rateLimitError = await enforceAuthRateLimit(requestHeaders, RATE_LIMIT);
  if (rateLimitError) {
    return rateLimitError;
  }

  const parsed = parseAuthFormData(formSchema, formData);
  if (!parsed.success) {
    return parsed.error;
  }

  const { email, password, rememberMe } = parsed.data;
  let response: Response;
  try {
    response = await auth.api.signInEmail({
      body: { email, password, rememberMe },
      headers: requestHeaders,
      asResponse: true,
    });
  } catch {
    return {
      errorMessages: ["Ocorreu um erro inesperado ao entrar na sua conta. Tente novamente mais tarde."],
    };
  }

  if (response.status === 401) {
    return {
      errorMessages: ["Não foi possível validar os dados informados. Verifique os campos e tente novamente."],
    };
  }

  if (!response.ok) {
    return {
      errorMessages: ["Ocorreu um erro inesperado ao entrar na sua conta. Tente novamente mais tarde."],
    };
  }

  return completeAuthRedirect();
};
