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
  namespace: "action:auth:sign-up:ip",
  limit: 5,
  windowInSeconds: 300,
} as const;

const MIN_NAME_LENGTH = 3;
const MAX_NAME_LENGTH = 100;

const formSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(MIN_NAME_LENGTH, {
        message: `O nome deve ter pelo menos ${MIN_NAME_LENGTH} caracteres.`,
      })
      .max(MAX_NAME_LENGTH, {
        message: `O nome deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`,
      }),
    email: emailFieldSchema,
    password: passwordFieldSchema("A senha"),
    confirmPassword: passwordFieldSchema("A confirmação de senha"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const signUpAction = async (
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

  const { name, email, password } = parsed.data;
  let response: Response;
  try {
    response = await auth.api.signUpEmail({
      body: { name, email, password },
      headers: requestHeaders,
      asResponse: true,
    });
  } catch {
    return {
      errorMessages: ["Ocorreu um erro inesperado ao cadastrar sua conta. Tente novamente mais tarde."],
    };
  }

  if (response.status === 422) {
    return {
      errorMessages: ["Não foi possível validar os dados informados. Verifique os campos e tente novamente."],
    };
  }

  if (!response.ok) {
    return {
      errorMessages: ["Ocorreu um erro inesperado ao cadastrar sua conta. Tente novamente mais tarde."],
    };
  }

  return completeAuthRedirect();
};
