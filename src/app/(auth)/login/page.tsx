import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { AuthHighlight } from "@/features/auth/components/auth-highlight";
import { AuthHighlightContent } from "@/features/auth/components/auth-highlight-content";
import { LoginForm } from "@/features/auth/components/forms/login/login-form";
import { auth } from "@/server/auth/auth";
import { routes } from "@/shared/lib/routes";
import { BookOpenCheck } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string | string[];
  }>;
}

const HIGHLIGHT_ITEMS = [
  "Continue exatamente do ponto onde parou.",
  "Acompanhe seu progresso por semestre e disciplina.",
  "Mantenha sua trilha de estudo organizada em um só lugar.",
];

const sanitizeCallbackUrl = (
  rawCallbackUrl?: string | string[],
): string | undefined => {
  const candidate = Array.isArray(rawCallbackUrl)
    ? rawCallbackUrl[0]
    : rawCallbackUrl;

  if (!candidate) {
    return undefined;
  }

  const isInternalRelativePath =
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.startsWith("/\\");

  return isInternalRelativePath ? candidate : undefined;
};

async function LoginContent({ searchParams }: LoginPageProps) {
  const [requestHeaders, resolvedSearchParams] = await Promise.all([
    headers(),
    searchParams,
  ]);

  const redirectTo = sanitizeCallbackUrl(resolvedSearchParams.callbackUrl);

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (session) {
    redirect(redirectTo ?? "/");
  }

  return (
    <AuthCard
      formTitle="Login"
      formDescription="Preencha os campos para acessar sua conta."
      formClassName="md:order-2"
      gridClassName="md:grid-cols-2"
      highlight={
        <AuthHighlight
          className="border-r border-border-subtle bg-linear-to-br from-ubl-blue/35 via-ubl-blue/20 to-ubl-green/15 md:order-1"
          topGlowClassName="-right-16 top-12 bg-ubl-blue/25"
          bottomGlowClassName="-left-16 bottom-12 bg-ubl-green/20"
        >
          <AuthHighlightContent
            title="Entre para continuar sua jornada de estudos."
            description="Faça login para acessar sua trilha personalizada e seguir com seus estudos de forma consistente."
            items={HIGHLIGHT_ITEMS}
            icon={BookOpenCheck}
            iconClassName="text-ubl-blue-text"
          />
        </AuthHighlight>
      }
      footer={
        <AuthFooter
          text="Ainda não tem conta?"
          linkHref={routes.signUp()}
          linkLabel="Criar conta"
          linkClassName="hover:text-ubl-blue-text"
        />
      }
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthCard>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}