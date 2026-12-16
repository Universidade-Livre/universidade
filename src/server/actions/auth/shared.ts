import "server-only";

import { rateLimit, rateLimitIdentifier } from "@/server/security/rate-limit";
import { routes } from "@/shared/lib/routes";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { APIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

type AuthFlow = "login" | "sign-up";

const RATE_LIMIT_MESSAGE =
  "Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.";
const INVALID_CREDENTIALS_MESSAGE = "E-mail ou senha inválidos.";
const EMAIL_NOT_VERIFIED_MESSAGE =
  "Confirme seu e-mail antes de acessar sua conta.";
const SIGN_UP_CONFLICT_MESSAGE =
  "Verifique os dados informados ou tente utilizar outro e-mail.";
const UNEXPECTED_ERROR_MESSAGE =
  "Ocorreu um erro interno. Tente novamente mais tarde.";

const ERROR_MESSAGES_BY_FLOW: Record<AuthFlow, Record<string, string>> = {
  login: {
    INVALID_EMAIL: INVALID_CREDENTIALS_MESSAGE,
    INVALID_PASSWORD: INVALID_CREDENTIALS_MESSAGE,
    INVALID_EMAIL_OR_PASSWORD: INVALID_CREDENTIALS_MESSAGE,
    EMAIL_NOT_VERIFIED: EMAIL_NOT_VERIFIED_MESSAGE,
  },
  "sign-up": {
    INVALID_EMAIL: "Informe um e-mail válido.",
    INVALID_PASSWORD: "Informe uma senha válida.",
    PASSWORD_TOO_SHORT: "A senha deve ter pelo menos 8 caracteres.",
    PASSWORD_TOO_LONG: "A senha deve ter no máximo 128 caracteres.",
    USER_ALREADY_EXISTS: SIGN_UP_CONFLICT_MESSAGE,
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: SIGN_UP_CONFLICT_MESSAGE,
  },
};

const STATUS_FALLBACKS_BY_FLOW: Record<AuthFlow, Record<number, string>> = {
  login: {
    401: INVALID_CREDENTIALS_MESSAGE,
    403: EMAIL_NOT_VERIFIED_MESSAGE,
  },
  "sign-up": {
    422: SIGN_UP_CONFLICT_MESSAGE,
  },
};

export const enforceAuthRateLimit = async (
  requestHeaders: Headers,
  options: { namespace: string; limit: number; windowInSeconds: number },
): Promise<AuthActionState | null> => {
  const ratelimit = await rateLimit({
    namespace: options.namespace,
    identifier: rateLimitIdentifier(requestHeaders),
    limit: options.limit,
    windowInSeconds: options.windowInSeconds,
  });

  if (!ratelimit.allowed) {
    return {
      errorMessages: [RATE_LIMIT_MESSAGE],
    };
  }

  return null;
};

export const getFormString = (formData: FormData, key: string): string => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

export const getFormBoolean = (formData: FormData, key: string): boolean => {
  const value = formData.get(key);
  return value === "true" || value === "on";
};

export const validateAuthInput = <TSchema extends z.ZodType>(
  schema: TSchema,
  input: unknown,
):
  | { success: true; data: z.infer<TSchema> }
  | { success: false; state: AuthActionState } => {
  const parsed = schema.safeParse(input);
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  const messages = Array.from(
    new Set(parsed.error.issues.map((issue) => issue.message)),
  );

  return {
    success: false,
    state: {
      errorMessages:
        messages.length > 0
          ? messages
          : ["Verifique os dados informados e tente novamente."],
    },
  };
};

export const handleAuthError = (
  error: unknown,
  flow: AuthFlow,
): AuthActionState => {
  if (error instanceof APIError) {
    if (error.statusCode === 429 || error.body?.code === "TOO_MANY_REQUESTS") {
      return { errorMessages: [RATE_LIMIT_MESSAGE] };
    }

    const code = typeof error.body?.code === "string" ? error.body.code : "";
    const mappedMessage =
      ERROR_MESSAGES_BY_FLOW[flow][code] ??
      STATUS_FALLBACKS_BY_FLOW[flow][error.statusCode];

    if (mappedMessage) {
      return { errorMessages: [mappedMessage] };
    }
  }

  console.error(`[auth:${flow}] Authentication error:`, error);
  return { errorMessages: [UNEXPECTED_ERROR_MESSAGE] };
};

export function completeAuthRedirect(destination = routes.home()): never {
  revalidatePath("/", "layout");
  revalidatePath("/", "page");
  redirect(destination);
}
