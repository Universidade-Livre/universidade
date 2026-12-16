"use client";

import { AuthFormErrorAlert } from "@/features/auth/components/forms/auth-form-error-alert";
import { useAuthRedirect } from "@/features/auth/hooks/use-auth-redirect";
import { loginAction } from "@/server/actions/auth/login";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Label } from "@/shared/components/ui/label";
import { LoginInput, loginSchema } from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { startTransition, useActionState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { FormTextField } from "../FormTextField";

interface LoginFormProps {
  redirectTo?: string;
}

const INITIAL_AUTH_STATE: AuthActionState = {
  errorMessages: [],
};

export function LoginForm({ redirectTo }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_AUTH_STATE,
  );

  useAuthRedirect(state.redirectTo);

  const methods = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = methods.handleSubmit((data) => {
    startTransition(() => {
      formAction({ ...data, redirectTo });
    });
  });

  const isLocked = isPending || Boolean(state.redirectTo);

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={isLocked}
        className="space-y-4"
      >
        <AuthFormErrorAlert
          title="Não foi possível entrar na sua conta."
          messages={state.errorMessages}
          className="-mt-4"
        />

        <FormTextField<LoginInput>
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="Digite seu email"
          readOnly={isLocked}
        />

        <FormTextField<LoginInput>
          name="password"
          label="Senha"
          type="password"
          autoComplete="current-password"
          placeholder="Digite sua senha"
          readOnly={isLocked}
        />

        <Controller
          name="rememberMe"
          control={methods.control}
          render={({ field }) => (
            <Label
              htmlFor="rememberMe"
              className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-300"
            >
              <Checkbox
                id="rememberMe"
                name={field.name}
                checked={field.value}
                disabled={isLocked}
                onCheckedChange={(checked) => field.onChange(checked === true)}
              />
              <span>Manter sessão ativa neste dispositivo</span>
            </Label>
          )}
        />

        <Button
          type="submit"
          disabled={isLocked}
          className="h-11 w-full cursor-pointer bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
        >
          {isLocked ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              <span>Entrando...</span>
            </>
          ) : (
            <>
              <span>Entrar</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>
    </FormProvider>
  );
}
