import "server-only";

import { rateLimit, rateLimitIdentifier } from "@/server/security/rate-limit";
import { routes } from "@/shared/lib/routes";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export const MAX_EMAIL_LENGTH = 254;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export interface AuthActionState {
  errorMessages: string[];
}

export const emailFieldSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: "Email inválido." }))
  .pipe(
    z.string().max(MAX_EMAIL_LENGTH, {
      message: `O email deve ter no máximo ${MAX_EMAIL_LENGTH} caracteres.`,
    }),
  );

export const passwordFieldSchema = (label = "A senha") =>
  z
    .string()
    .min(MIN_PASSWORD_LENGTH, {
      message: `${label} deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    })
    .max(MAX_PASSWORD_LENGTH, {
      message: `${label} deve ter no máximo ${MAX_PASSWORD_LENGTH} caracteres.`,
    });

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
      errorMessages: ["Muitas requisições. Tente novamente em alguns instantes."],
    };
  }

  return null;
};

export const parseAuthFormData = <T>(
  schema: z.ZodType<T>,
  formData: FormData,
): { success: true; data: T } | { success: false; error: AuthActionState } => {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  const messages = Array.from(
    new Set(parsed.error.issues.map((issue) => issue.message)),
  );

  return {
    success: false,
    error: {
      errorMessages:
        messages.length > 0
          ? messages
          : ["Não foi possível validar os dados informados. Verifique os campos e tente novamente."],
    },
  };
};

export const completeAuthRedirect = (): never => {
  revalidatePath("/", "layout");
  revalidatePath("/", "page");
  redirect(routes.home());
};
