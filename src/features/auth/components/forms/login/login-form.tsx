"use client";

import { AuthFormErrorAlert } from "@/features/auth/components/forms/auth-form-error-alert";
import { loginAction } from "@/server/actions/auth/login";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { LoginInput, loginSchema } from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { startTransition, useActionState } from "react";
import { Controller, useForm } from "react-hook-form";

const INITIAL_AUTH_STATE: AuthActionState = {
  errorMessages: [],
};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_AUTH_STATE,
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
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
        title="Não foi possível entrar na sua conta."
        messages={state.errorMessages}
        className="-mt-4"
      />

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

      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-medium text-zinc-200">
          Senha
        </Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="Digite sua senha"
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

      <Controller
        name="rememberMe"
        control={control}
        render={({ field }) => (
          <Label
            htmlFor="rememberMe"
            className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-300"
          >
            <Checkbox
              id="rememberMe"
              name={field.name}
              checked={field.value}
              disabled={isPending}
              onCheckedChange={(checked) => field.onChange(checked === true)}
            />
            <span>Manter sessão ativa neste dispositivo</span>
          </Label>
        )}
      />

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 w-full cursor-pointer bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
      >
        {isPending ? "Entrando..." : "Entrar"}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
