import { ColorTokensSection } from "@/features/design-system/components/color-tokens-section";
import { CustomCardsSection } from "@/features/design-system/components/custom-cards-section";
import { DesignSection } from "@/features/design-system/components/design-section";
import { DesignShowcaseNav } from "@/features/design-system/components/design-showcase-nav";
import { GuidelinesSection } from "@/features/design-system/components/guidelines-section";
import { IsometricArtsSection } from "@/features/design-system/components/isometric-arts-section";
import { LayoutPatternsSection } from "@/features/design-system/components/layout-patterns-section";
import { SpacingRadiusSection } from "@/features/design-system/components/spacing-radius-section";
import { TypographySection } from "@/features/design-system/components/typography-section";
import { UiComponentsSection } from "@/features/design-system/components/ui-components-section";
import { Badge, StatusDot } from "@/shared/components/ui/badge";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Design System (Dev) | UBL",
  robots: { index: false, follow: false },
};

const PRINCIPLES: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: "Clareza de estúdio acadêmico",
    body: "Interface quieta e previsível, feita para longas sessões de estudo noturno sem ruído visual nem glows decorativos.",
  },
  {
    title: "Tokens acima de classes avulsas",
    body: "Toda cor, borda e superfície responde a um papel semântico — permitindo consistência entre contribuidores e agentes.",
  },
  {
    title: "Estrutura comunica informação",
    body: "Raios, divisórias e numeração existem apenas quando expressam hierarquia real ou sequência curricular.",
  },
];

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
        <aside className="min-w-0">
          <DesignShowcaseNav />
        </aside>

        <div className="min-w-0 space-y-12">
          <DesignSection
            id="identidade"
            title="Identidade Visual UBL"
            description="Proposta v1 do guia visual da Universidade Brasileira Livre. Esta rota existe exclusivamente em desenvolvimento e retorna 404 em produção."
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="h-1.5 w-full bg-linear-to-r from-ubl-green to-ubl-blue" />
              <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusDot tone="warning">
                      Apenas ambiente de teste
                    </StatusDot>
                    <Badge variant="secondary">Proposta v1.1</Badge>
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Universidade Brasileira Livre
                  </h1>
                  <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Sistema visual aberto, construído em cima das cores oficiais{" "}
                    <span className="font-medium text-ubl-green">
                      Verde UBL
                    </span>{" "}
                    e{" "}
                    <span className="font-medium text-ubl-blue-text">Azul UBL</span>,
                    sobre superfícies neutras em modo escuro para conforto e foco.
                  </p>
                </div>

                <div className="shrink-0 rounded-xl border border-border bg-background px-5 py-4">
                  <span className="block bg-linear-to-r from-ubl-green via-ubl-blue to-ubl-blue bg-clip-text text-4xl font-bold tracking-tight text-transparent">
                    UBL
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    Wordmark oficial (sem ícone)
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {PRINCIPLES.map((principle) => (
                <div
                  key={principle.title}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <h3 className="text-sm font-semibold text-foreground">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {principle.body}
                  </p>
                </div>
              ))}
            </div>
          </DesignSection>

          <ColorTokensSection />
          <TypographySection />
          <SpacingRadiusSection />
          <UiComponentsSection />
          <CustomCardsSection />
          <IsometricArtsSection />
          <LayoutPatternsSection />
          <GuidelinesSection />
        </div>
      </div>
    </div>
  );
}
