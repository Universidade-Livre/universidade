import { z } from "zod";

const MIN_NAME_LENGTH = 3;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const MAX_REDIRECT_LENGTH = 512;

const isControlCode = (code: number): boolean =>
  code <= 0x1f || (code >= 0x7f && code <= 0x9f);

const isBidiCode = (code: number): boolean =>
  (code >= 0x202a && code <= 0x202e) || (code >= 0x2066 && code <= 0x2069);

const isZeroWidthCode = (code: number): boolean =>
  code >= 0x200b && code <= 0x200f;

const hasControlChars = (value: string): boolean => {
  for (let i = 0; i < value.length; i += 1) {
    if (isControlCode(value.charCodeAt(i))) {
      return true;
    }
  }
  return false;
};

const hasInvalidPasswordChars = (value: string): boolean => {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (isControlCode(code) || isZeroWidthCode(code) || isBidiCode(code)) {
      return true;
    }
  }
  return false;
};

const hasInvalidNameChars = (value: string): boolean => {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (isControlCode(code) || isBidiCode(code)) {
      return true;
    }
  }
  return false;
};

const ENCODED_SLASH_RE = /%2f|%5c/i;
const DISALLOWED_REDIRECT_PATHS = new Set(["/login", "/sign-up"]);

export const sanitizeInternalRedirect = (
  raw?: string | string[],
): string | undefined => {
  const candidate = Array.isArray(raw) ? raw[0] : raw;

  if (
    typeof candidate !== "string" ||
    candidate.length === 0 ||
    candidate.length > MAX_REDIRECT_LENGTH ||
    hasControlChars(candidate) ||
    candidate.includes("\\") ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//")
  ) {
    return undefined;
  }

  const pathPortion = candidate.split(/[?#]/, 1)[0] ?? "";
  if (ENCODED_SLASH_RE.test(pathPortion)) {
    return undefined;
  }

  try {
    const parsed = new URL(candidate, "https://ubl.internal");
    if (
      parsed.origin !== "https://ubl.internal" ||
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//") ||
      DISALLOWED_REDIRECT_PATHS.has(parsed.pathname) ||
      parsed.pathname.startsWith("/api/")
    ) {
      return undefined;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return undefined;
  }
};

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z
      .email({ error: "Informe um e-mail válido." })
      .max(MAX_EMAIL_LENGTH, {
        error: `O e-mail deve ter no máximo ${MAX_EMAIL_LENGTH} caracteres.`,
      }),
  );

export const passwordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, {
    error: `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
  })
  .max(MAX_PASSWORD_LENGTH, {
    error: `A senha deve ter no máximo ${MAX_PASSWORD_LENGTH} caracteres.`,
  })
  .refine((value) => value.trim().length >= MIN_PASSWORD_LENGTH, {
    error: `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres úteis (sem apenas espaços).`,
  })
  .refine((value) => !hasInvalidPasswordChars(value), {
    error: "A senha contém caracteres inválidos.",
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, { error: "Informe sua senha." })
    .max(MAX_PASSWORD_LENGTH, { error: "E-mail ou senha inválidos." }),
  rememberMe: z.boolean(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const loginActionPayloadSchema = loginSchema.extend({
  redirectTo: z.string().max(MAX_REDIRECT_LENGTH).optional(),
});

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(MIN_NAME_LENGTH, {
        error: `O nome deve ter pelo menos ${MIN_NAME_LENGTH} caracteres.`,
      })
      .max(MAX_NAME_LENGTH, {
        error: `O nome deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`,
      })
      .refine((value) => !hasInvalidNameChars(value), {
        error: "O nome contém caracteres inválidos.",
      }),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, { error: "Confirme sua senha." }),
  })
  .refine(
    (data) =>
      data.confirmPassword.length === 0 ||
      data.password === data.confirmPassword,
    {
      error: "As senhas não coincidem.",
      path: ["confirmPassword"],
    },
  );

export type SignUpInput = z.infer<typeof signUpSchema>;

export const signUpActionPayloadSchema = signUpSchema.extend({
  redirectTo: z.string().max(MAX_REDIRECT_LENGTH).optional(),
});
