import { z } from "zod";

const MIN_NAME_LENGTH = 3;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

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
  .refine((value) => value.trim().length > 0, {
    error: "A senha não pode conter apenas espaços.",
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
