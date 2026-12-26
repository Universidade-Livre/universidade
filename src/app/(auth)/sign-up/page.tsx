import { SignUpForm } from "@/features/auth/components/forms/sign-up/sign-up-form";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { AuthHighlight } from "@/features/auth/components/auth-highlight";
import { AuthHighlightContent } from "@/features/auth/components/auth-highlight-content";
import { CheckCircle2 } from "lucide-react";

const highlightItems = [
  "Organize seus estudos por trilhas e etapas.",
  "Acesse conteúdos selecionados para seu objetivo.",
  "Registre seu avanço com visão clara da jornada.",
];

export const SignUpPage = () => {
  return (
    <AuthCard
      formTitle="Criar conta"
      formDescription="Cadastre-se para salvar sua trilha e acompanhar sua evolução."
      formClassName="md:order-1"
      gridClassName="md:grid-cols-2"
      highlight={
        <AuthHighlight className="border-l border-border-subtle border-t-2 border-t-ubl-green md:order-2">
          <AuthHighlightContent
            title="Comece sua trilha com objetivos claros."
            description="Crie seu perfil para transformar conteúdos de qualidade em uma rotina de estudo contínua."
            items={highlightItems}
            icon={CheckCircle2}
            iconClassName="text-ubl-green-text"
          />
        </AuthHighlight>
      }
      footer={
        <AuthFooter
          text="Já possui conta?"
          linkHref="/login"
          linkLabel="Fazer login"
          linkClassName="hover:text-ubl-green-text"
        />
      }
    >
      <SignUpForm />
    </AuthCard>
  );
};

export default SignUpPage;
