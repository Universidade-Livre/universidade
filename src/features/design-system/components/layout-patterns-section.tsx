import { DesignSection } from "@/features/design-system/components/design-section";
import BetaBanner from "@/shared/components/layout/beta-banner";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/page-header";
import { BookOpen, GraduationCap, Home, Menu, User } from "lucide-react";

export const LayoutPatternsSection = () => {
  return (
    <DesignSection
      id="layout"
      title="Layout & Navegação"
      description="Estrutura persistente de cabeçalho, aviso beta e cabeçalho de página. Todos os containers respeitam o mesmo eixo horizontal (max-w-7xl px-4 sm:px-6)."
    >
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Shell global (Navbar + BetaBanner fixos no topo)
        </h3>
        <div className="overflow-hidden rounded-xl border border-border">
          {/* Mock do Navbar seguindo a anatomia oficial */}
          <div className="flex h-14 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6">
            <div className="flex flex-col leading-none">
              <span className="bg-linear-to-r from-ubl-green via-ubl-blue to-ubl-blue bg-clip-text text-2xl font-bold tracking-tight text-transparent">
                UBL
              </span>
              <span className="hidden text-[10px] font-medium tracking-wide text-muted-foreground sm:block">
                Universidade Brasileira Livre
              </span>
            </div>

            <div className="hidden items-center gap-1 md:flex">
              <span className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <Home className="h-3.5 w-3.5" />
                Início
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-foreground">
                <BookOpen className="h-3.5 w-3.5" />
                Grade Curricular
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <GraduationCap className="h-3.5 w-3.5" />
                Meu Curso
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary text-foreground">
                <User className="h-4 w-4" />
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground md:hidden">
                <Menu className="h-4 w-4" />
              </span>
            </div>
          </div>

          {/* Componente real BetaBanner */}
          <BetaBanner />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Primitivo PageHeader (src/shared/components/ui/page-header.tsx)
        </h3>
        <div className="rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
          <PageHeader
            title="Grade Curricular"
            description="Explore as etapas, disciplinas e pré-requisitos organizados pela comunidade."
            actions={
              <>
                <Button variant="outline" size="sm">
                  Ver grafo
                </Button>
                <Button size="sm" variant="brand">
                  Começar estudos
                </Button>
              </>
            }
          />
          <p className="mt-4 text-xs text-muted-foreground">
            Alinhamento à esquerda por padrão em páginas de conteúdo e dashboards; reserva-se alinhamento central apenas para estados vazios ou hero de landing page.
          </p>
        </div>
      </div>
    </DesignSection>
  );
};
