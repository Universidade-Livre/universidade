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

export const LoginForm = () => {
  const [state, formAction, isActionPending] = useActionState(
    loginAction,
    INITIAL_AUTH_STATE,
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const isPending = isActionPending || isSubmitting;

  const onSubmit = handleSubmit((data) => {
    const formData = new FormData();
    formData.set("email", data.email);
    formData.set("password", data.password);
    formData.set("rememberMe", String(data.rememberMe));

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
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
        {errors.email?.message ? (
          <p className="text-xs text-red-400" role="alert">
            {errors.email.message}
          </p>
        ) : null}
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
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
        {errors.password?.message ? (
          <p className="text-xs text-red-400" role="alert">
            {errors.password.message}
          </p>
        ) : null}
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
              checked={field.value}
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
};

export default LoginForm;
