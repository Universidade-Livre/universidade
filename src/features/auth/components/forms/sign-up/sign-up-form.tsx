"use client";

import { AuthFormErrorAlert } from "@/features/auth/components/forms/auth-form-error-alert";
import { useAuthRedirect } from "@/features/auth/hooks/use-auth-redirect";
import { signUpAction } from "@/server/actions/auth/sign-up";
import { Button } from "@/shared/components/ui/button";
import { SignUpInput, signUpSchema } from "@/shared/schemas/auth.schema";
import { AuthActionState } from "@/shared/types/auth/auth-action-state.interface";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { startTransition, useActionState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormTextField } from "../FormTextField";

interface SignUpFormProps {
  redirectTo?: string;
}

const INITIAL_AUTH_STATE: AuthActionState = {
  errorMessages: [],
};

export function SignUpForm({ redirectTo }: SignUpFormProps) {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    INITIAL_AUTH_STATE,
  );

  useAuthRedirect(state.redirectTo);

  const methods = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const isLocked = isPending || Boolean(state.redirectTo);

  const onSubmit = methods.handleSubmit((data) => {
    if (isLocked) {
      return;
    }
    startTransition(() => {
      formAction({ ...data, redirectTo });
    });
  });

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={isLocked}
        className="space-y-4"
      >
        <AuthFormErrorAlert
          title="Não foi possível cadastrar sua conta."
          messages={state.errorMessages}
        />

        <FormTextField<SignUpInput>
          name="name"
          label="Nome"
          type="text"
          autoComplete="name"
          placeholder="Seu nome"
          readOnly={isLocked}
        />

        <FormTextField<SignUpInput>
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="Digite seu e-mail"
          readOnly={isLocked}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormTextField<SignUpInput>
            name="password"
            label="Senha"
            type="password"
            autoComplete="new-password"
            placeholder="Digite uma senha"
            readOnly={isLocked}
          />

          <FormTextField<SignUpInput>
            name="confirmPassword"
            label="Confirmar senha"
            type="password"
            autoComplete="new-password"
            placeholder="Repita a senha"
            readOnly={isLocked}
          />
        </div>

        <Button
          type="submit"
          variant="brand"
          disabled={isLocked}
          className="h-11 w-full"
        >
          {isLocked ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              <span>Criando conta...</span>
            </>
          ) : (
            <>
              <span>Criar conta</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>
    </FormProvider>
  );
}
