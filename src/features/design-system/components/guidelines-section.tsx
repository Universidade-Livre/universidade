import { DesignSection } from "@/features/design-system/components/design-section";
import { Check, X } from "lucide-react";

const DO_ITEMS: ReadonlyArray<string> = [
  "Usar tokens semânticos com fundo opaco: bg-background, bg-sidebar, bg-card, bg-muted, bg-secondary, bg-accent.",
  "Usar StatusDot (bolinha + texto neutro) como indicador padrão de status em cards e listas.",
  "Quando precisar de Badge em caixa, usar rounded-md sem borda colorida e cor de fundo/texto do mesmo token.",
  "Reservar Verde UBL (#29AD7A) e Azul UBL (#406FB5) para marca, progresso e diferenciação de curso.",
  "Aplicar tabular-nums em qualquer número dinâmico (aulas, durações, percentuais).",
  "Reutilizar os primitivos de src/shared/components/ui/ antes de criar componentes novos.",
];

const DONT_ITEMS: ReadonlyArray<string> = [
  "Usar fundos translúcidos direto sobre o BackgroundGrid (ex.: bg-card/50, bg-ubl-green/5) — a grade vaza atrás do texto.",
  "Usar pílulas rounded-full com borda colorida e fundo contrastante para status simples.",
  "Misturar paletas neutras concorrentes (gray-*, slate-*, neutral-*, stone-*).",
  "Hardcodar hexadecimais em className (ex.: bg-[#131720]) ou usar glows/blurs decorativos.",
  "Colocar o mesmo border-radius e a mesma sombra pesada em tudo sem hierarquia.",
  "Deixar foco de teclado invisível ou criar overflow horizontal em telas móveis.",
];

const OPEN_DECISIONS: ReadonlyArray<{
  topic: string;
  options: string;
}> = [
  {
    topic: "BackgroundGrid global vs apenas Landing Page",
    options:
      "No workspace o BackgroundGrid já é desativado. Avaliar se vale restringir a grade apenas à Home ou manter em todas as páginas exigindo sempre bg-card opaco nos blocos de texto.",
  },
  {
    topic: "Fonte secundária / monoespaçada",
    options:
      "Hoje --font-mono aponta para Roboto (sans-serif). Opções: (A) adicionar JetBrains Mono real para código/IDs; (B) manter Exo 2 para títulos + Roboto para corpo.",
  },
  {
    topic: "Guardrail de tokens já travado em 0 zinc-*",
    options:
      "Todas as rotas foram migradas para tokens semânticos (0 ocorrências de zinc-*, sky-*, gray-*, slate-*, neutral-* e stone-*). Próximo passo opcional: cobrir também globals.css e red-*/emerald-*/blue-*.",
  },
  {
    topic: "Hierarquia de variantes de Button",
    options:
      "default (claro bg-primary) para ação neutra de destaque; brand / brand-blue para CTAs de marca; secondary (escuro) e outline para ações secundárias.",
  },
];

export const GuidelinesSection = () => {
  return (
    <DesignSection
      id="diretrizes"
      title="Faça / Não faça & Pontos para Refinamento"
      description="Resumo rápido para revisar PRs e orientar novos contribuidores e agentes. Os itens ao final são decisões em aberto para você opinar antes de aplicarmos globalmente."
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border-subtle border-t-2 border-t-ubl-green bg-card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ubl-green">
            <Check className="h-4 w-4" />
            <span>Faça</span>
          </h3>
          <ul className="space-y-2.5 text-xs leading-relaxed text-foreground/90">
            {DO_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ubl-green" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 rounded-xl border border-border-subtle border-t-2 border-t-destructive bg-card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-destructive">
            <X className="h-4 w-4" />
            <span>Não faça</span>
          </h3>
          <ul className="space-y-2.5 text-xs leading-relaxed text-foreground/90">
            {DONT_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Decisões abertas para sua avaliação
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {OPEN_DECISIONS.map((item) => (
            <div
              key={item.topic}
              className="rounded-xl bg-card p-4"
            >
              <p className="text-sm font-semibold text-foreground">
                {item.topic}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {item.options}
              </p>
            </div>
          ))}
        </div>
      </div>
    </DesignSection>
  );
};
