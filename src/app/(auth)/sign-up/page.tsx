import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { AuthHighlight } from "@/features/auth/components/auth-highlight";
import { AuthHighlightContent } from "@/features/auth/components/auth-highlight-content";
import { SignUpForm } from "@/features/auth/components/forms/sign-up/sign-up-form";
import { getServerSession } from "@/server/auth/auth";
import { routes } from "@/shared/lib/routes";
import { sanitizeInternalRedirect } from "@/shared/schemas/auth.schema";
import { CheckCircle2 } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";

interface SignUpPageProps {
  searchParams: Promise<{
    callbackUrl?: string | string[];
  }>;
}

const HIGHLIGHT_ITEMS = [
  "Organize seus estudos por trilhas e etapas.",
  "Acesse conteúdos selecionados para seu objetivo.",
  "Registre seu avanço com visão clara da jornada.",
];

async function SignUpContent({ searchParams }: SignUpPageProps) {
  const [session, resolvedSearchParams] = await Promise.all([
    getServerSession(),
    searchParams,
  ]);

  const redirectTo = sanitizeInternalRedirect(resolvedSearchParams.callbackUrl);

  if (session) {
    redirect(redirectTo ?? routes.home());
  }

  const loginHref = redirectTo
    ? `${routes.login()}?callbackUrl=${encodeURIComponent(redirectTo)}`
    : routes.login();

  return (
    <AuthCard
      formTitle="Criar conta"
      formDescription="Cadastre-se para salvar sua trilha e acompanhar sua evolução."
      formClassName="md:order-1"
      gridClassName="md:grid-cols-2"
      highlight={
        <AuthHighlight
          className="border-l border-border-subtle bg-linear-to-br from-ubl-green/30 via-ubl-green/15 to-ubl-blue/20 md:order-2"
          topGlowClassName="-left-16 top-10 bg-ubl-green/25"
          bottomGlowClassName="-right-16 bottom-10 bg-ubl-blue/25"
        >
          <AuthHighlightContent
            title="Comece sua trilha com objetivos claros."
            description="Crie seu perfil para transformar conteúdos de qualidade em uma rotina de estudo contínua."
            items={HIGHLIGHT_ITEMS}
            icon={CheckCircle2}
            iconClassName="text-ubl-green-text"
          />
        </AuthHighlight>
      }
      footer={
        <AuthFooter
          text="Já possui conta?"
          linkHref={loginHref}
          linkLabel="Fazer login"
          linkClassName="hover:text-ubl-green-text"
        />
      }
    >
      <SignUpForm redirectTo={redirectTo} />
    </AuthCard>
  );
}

export const SignUpPage = ({ searchParams }: SignUpPageProps) => {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SignUpContent searchParams={searchParams} />
    </Suspense>
  );
};

export default SignUpPage;
