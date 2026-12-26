"use client";

import { DesignSection } from "@/features/design-system/components/design-section";
import { Badge, StatusDot } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import { Check, Copy } from "lucide-react";
import { memo, useCallback, useState } from "react";

interface ColorToken {
  name: string;
  token: string;
  className: string;
  swatchClass: string;
  value: string;
  usage: string;
}

const BRAND_TOKENS: ReadonlyArray<ColorToken> = [
  {
    name: "Verde UBL",
    token: "--color-ubl-green",
    className: "bg-ubl-green",
    swatchClass: "bg-ubl-green",
    value: "#29AD7A / oklch(0.611 0.118 162.5)",
    usage: "Progresso concluído, Ciência da Computação, sinais open-source.",
  },
  {
    name: "Azul UBL",
    token: "--color-ubl-blue",
    className: "bg-ubl-blue",
    swatchClass: "bg-ubl-blue",
    value: "#406FB5 / oklch(0.479 0.108 257.9)",
    usage: "Matemática, botões primários azuis, barras e acentos.",
  },
  {
    name: "Azul UBL (texto)",
    token: "--color-ubl-blue-text",
    className: "text-ubl-blue-text",
    swatchClass: "bg-ubl-blue-text",
    value: "oklch(0.69 0.082 257.9)",
    usage: "Mesmo matiz do Azul UBL, mais claro e sóbrio para leitura no escuro (substitui sky-*).",
  },
];

const SURFACE_TOKENS: ReadonlyArray<ColorToken> = [
  {
    name: "Background (Nível 0)",
    token: "--background",
    className: "bg-background",
    swatchClass: "bg-background",
    value: "oklch(0.125 0 0) · ~#080808",
    usage: "Canvas geral da página e fundo do BetaBanner.",
  },
  {
    name: "Sidebar (Nível 1)",
    token: "--sidebar",
    className: "bg-sidebar",
    swatchClass: "bg-sidebar",
    value: "oklch(0.155 0 0) · ~#0e0e0e",
    usage: "Barras laterais fixas do workspace e playlist de aulas.",
  },
  {
    name: "Card (Nível 2)",
    token: "--card",
    className: "bg-card",
    swatchClass: "bg-card",
    value: "oklch(0.175 0 0) · ~#121212",
    usage: "Superfície opaca padrão de cards, navbar e painéis.",
  },
  {
    name: "Muted (Nível 3)",
    token: "--muted",
    className: "bg-muted",
    swatchClass: "bg-muted",
    value: "oklch(0.22 0 0) · ~#1b1b1b",
    usage: "Blocos internos, skeletons e fundos de apoio discretos.",
  },
  {
    name: "Secondary (Nível 4)",
    token: "--secondary",
    className: "bg-secondary",
    swatchClass: "bg-secondary",
    value: "oklch(0.265 0 0) · ~#252525",
    usage: "Abas selecionadas, badges sutis e botões secundários.",
  },
  {
    name: "Accent / Hover (Nível 5)",
    token: "--accent",
    className: "bg-accent",
    swatchClass: "bg-accent",
    value: "oklch(0.32 0 0) · ~#323232",
    usage: "Hover de menus, botões ghost e itens em destaque.",
  },
];

const TEXT_TOKENS: ReadonlyArray<ColorToken> = [
  {
    name: "Foreground",
    token: "--foreground",
    className: "text-foreground",
    swatchClass: "bg-foreground",
    value: "oklch(0.985 0 0)",
    usage: "Títulos, texto principal e rótulos de ação.",
  },
  {
    name: "Muted Foreground",
    token: "--muted-foreground",
    className: "text-muted-foreground",
    swatchClass: "bg-muted-foreground",
    value: "oklch(0.73 0 0)",
    usage: "Metadados, descrições, ícones auxiliares e placeholders.",
  },
  {
    name: "Border Subtle",
    token: "--border-subtle",
    className: "border-border-subtle",
    swatchClass: "bg-card ring-1 ring-inset ring-border-subtle",
    value: "oklch(1 0 0 / 5%)",
    usage: "Contorno discreto para cards e listas sem parecer linha branca.",
  },
  {
    name: "Border",
    token: "--border",
    className: "border-border",
    swatchClass: "bg-card ring-1 ring-inset ring-border",
    value: "oklch(1 0 0 / 9%)",
    usage: "Divisórias estruturais (navbar, sidebar, separadores).",
  },
  {
    name: "Border Strong",
    token: "--border-strong",
    className: "border-border-strong",
    swatchClass: "bg-card ring-1 ring-inset ring-border-strong",
    value: "oklch(1 0 0 / 16%)",
    usage: "Hover, foco, dashed de empty states e controles ativos.",
  },
  {
    name: "Destructive",
    token: "--destructive",
    className: "bg-destructive",
    swatchClass: "bg-destructive",
    value: "oklch(0.704 0.191 22.216)",
    usage: "Erros de validação e ações irreversíveis.",
  },
];

const STATE_TOKENS: ReadonlyArray<{
  label: string;
  description: string;
  tone: "success" | "info" | "neutral" | "warning" | "destructive";
  badgeVariant: "success" | "info" | "secondary" | "warning" | "destructive";
}> = [
  {
    label: "Concluído",
    description: "Aula ou disciplina finalizada.",
    tone: "success",
    badgeVariant: "success",
  },
  {
    label: "Em andamento",
    description: "Progresso iniciado ou ativo.",
    tone: "info",
    badgeVariant: "info",
  },
  {
    label: "Não iniciada",
    description: "Disponível sem registros ainda.",
    tone: "neutral",
    badgeVariant: "secondary",
  },
  {
    label: "Beta / Atenção",
    description: "Avisos e dicas de bloqueio.",
    tone: "warning",
    badgeVariant: "warning",
  },
  {
    label: "Erro",
    description: "Falhas de rede ou vídeo.",
    tone: "destructive",
    badgeVariant: "destructive",
  },
];

const SwatchCard = memo(({ item }: { item: ColorToken }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(item.className);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }, [item.className]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copiar classe ${item.className} (${item.name})`}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div
        className={cn("h-16 w-full border-b border-border", item.swatchClass)}
      />
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">
            {item.name}
          </span>
          {copied ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-ubl-green" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100" />
          )}
        </div>
        <code className="text-xs tabular-nums text-muted-foreground">
          {copied ? "Copiado!" : `${item.className} · ${item.token}`}
        </code>
        <p className="text-[11px] tabular-nums text-muted-foreground">
          {item.value}
        </p>
        <p className="mt-auto pt-1 text-xs leading-relaxed text-foreground/85">
          {item.usage}
        </p>
      </div>
    </button>
  );
});

export const ColorTokensSection = () => {
  return (
    <DesignSection
      id="cores"
      title="Paleta & Tokens Semânticos"
      description="Escada de superfícies com degraus reais de luminosidade (sem tons duplicados) e fundos opacos para que a grade do canvas nunca prejudique a leitura."
    >
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Cores oficiais da marca
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {BRAND_TOKENS.map((item) => (
            <SwatchCard key={item.token} item={item} />
          ))}
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="h-2.5 w-full bg-linear-to-r from-ubl-green to-ubl-blue" />
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
            <span className="font-medium text-foreground">
              Gradiente institucional (uso restrito: wordmark UBL e barras de progresso)
            </span>
            <code className="text-muted-foreground">
              from-ubl-green to-ubl-blue
            </code>
          </div>
        </div>
      </div>

      {/* Comparativo lado a lado sem bordas grossas entre swatches */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Escala contínua de superfícies (comparação direta)
        </h3>
        <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-border sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "background", l: "0.125", cls: "bg-background" },
            { label: "sidebar", l: "0.155", cls: "bg-sidebar" },
            { label: "card", l: "0.175", cls: "bg-card" },
            { label: "muted", l: "0.220", cls: "bg-muted" },
            { label: "secondary", l: "0.265", cls: "bg-secondary" },
            { label: "accent", l: "0.320", cls: "bg-accent" },
          ].map((step) => (
            <div
              key={step.label}
              className={cn(
                "flex h-24 flex-col justify-between p-3 text-xs",
                step.cls,
              )}
            >
              <span className="font-semibold text-foreground">{step.label}</span>
              <span className="tabular-nums text-muted-foreground">
                {`L ${step.l}`}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SURFACE_TOKENS.map((item) => (
            <SwatchCard key={item.token} item={item} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Texto, borda e feedback
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TEXT_TOKENS.map((item) => (
            <SwatchCard key={item.token} item={item} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Estados semânticos: Minimalista vs Badge sutil
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {STATE_TOKENS.map((state) => (
            <div
              key={state.label}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5"
            >
              <div className="space-y-2">
                <span className="block text-[11px] text-muted-foreground">
                  Minimalista (padrão)
                </span>
                <StatusDot tone={state.tone}>{state.label}</StatusDot>
              </div>
              <div className="space-y-2 border-t border-border pt-2.5">
                <span className="block text-[11px] text-muted-foreground">
                  Badge sutil (caixa)
                </span>
                <Badge variant={state.badgeVariant}>{state.label}</Badge>
              </div>
              <p className="mt-auto text-xs leading-relaxed text-muted-foreground">
                {state.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </DesignSection>
  );
};
