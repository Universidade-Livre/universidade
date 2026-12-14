"use client";

import { AuthFormErrorAlert } from "@/features/auth/components/forms/auth-form-error-alert";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { PasswordInput } from "@/shared/components/ui/password-input";
import { signUpAction } from "@/server/actions/auth/sign-up";
import { ArrowRight } from "lucide-react";
import { useActionState } from "react";

export const SignUpForm = () => {
  const [state, formAction, isPending] = useActionState(signUpAction, {
    errorMessages: [],
  });

  return (
    <form action={formAction} className="space-y-4">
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
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Seu nome"
          minLength={3}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium text-zinc-200">
          E-mail
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Digite seu email"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label
            htmlFor="password"
            className="text-sm font-medium text-zinc-200"
          >
            Senha
          </Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Digite uma senha"
            minLength={8}
            required
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="confirmPassword"
            className="text-sm font-medium text-zinc-200"
          >
            Confirmar senha
          </Label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repita a senha"
            minLength={8}
            required
          />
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
};

export default SignUpForm;
