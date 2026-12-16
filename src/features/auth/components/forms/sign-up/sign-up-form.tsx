"use client";

import { AuthFormErrorAlert } from "@/features/auth/components/forms/auth-form-error-alert";
import { signUpAction } from "@/server/actions/auth/sign-up";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { SignUpInput, signUpSchema } from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { startTransition, useActionState } from "react";
import { useForm } from "react-hook-form";

const INITIAL_AUTH_STATE: AuthActionState = {
  errorMessages: [],
};

export function SignUpForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    INITIAL_AUTH_STATE,
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = handleSubmit((_, event) => {
    const form = event?.currentTarget as HTMLFormElement | undefined;
    const formData = form ? new FormData(form) : new FormData();

    startTransition(() => {
      formAction(formData);
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <AuthFormErrorAlert
        title="Não foi possível cadastrar sua conta."
        messages={state.errorMessages}
        className="-mt-4"
      />

      <div className="space-y-2">
        <Label htmlFor="name" className="text-sm font-medium text-zinc-200">
          Nome
        </Label>
        <Input
          id="name"
          type="text"
          autoComplete="name"
          placeholder="Seu nome"
          disabled={isPending}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
        {errors.name?.message && (
          <p id="name-error" className="text-xs text-red-400" role="alert">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium text-zinc-200">
          E-mail
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="Digite seu email"
          disabled={isPending}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        {errors.email?.message && (
          <p id="email-error" className="text-xs text-red-400" role="alert">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label
            htmlFor="password"
            className="text-sm font-medium text-zinc-200"
          >
            Senha
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Digite uma senha"
            disabled={isPending}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
          {errors.password?.message && (
            <p id="password-error" className="text-xs text-red-400" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="confirmPassword"
            className="text-sm font-medium text-zinc-200"
          >
            Confirmar senha
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repita a senha"
            disabled={isPending}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword ? "confirmPassword-error" : undefined
            }
            {...register("confirmPassword")}
          />
          {errors.confirmPassword?.message && (
            <p
              id="confirmPassword-error"
              className="text-xs text-red-400"
              role="alert"
            >
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 w-full cursor-pointer bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
      >
        {isPending ? "Criando conta..." : "Criar conta"}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
