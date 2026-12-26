"use client";

import { DesignSection } from "@/features/design-system/components/design-section";
import { Badge, StatusDot } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import { Check, Copy } from "lucide-react";
import { memo, useCallback, useState, useSyncExternalStore } from "react";

interface ColorToken {
  name: string;
  token: string;
  className: string;
  swatchClass: string;
  usage: string;
}

const BRAND_TOKENS: ReadonlyArray<ColorToken> = [
  {
    name: "Verde UBL",
    token: "--color-ubl-green",
    className: "bg-ubl-green",
    swatchClass: "bg-ubl-green",
    usage: "CTA principal de Computação (com text-background), barras e marca.",
  },
  {
    name: "Verde UBL (texto)",
    token: "--color-ubl-green-text",
    className: "text-ubl-green-text",
    swatchClass: "bg-ubl-green-text",
    usage: "Textos, ícones e status sobre fundo escuro.",
  },
  {
    name: "Verde UBL (superfície)",
    token: "--color-ubl-green-surface",
    className: "bg-ubl-green-surface",
    swatchClass: "bg-ubl-green-surface",
    usage: "Superfície opaca para badges, abas e seleções (sem borda colorida).",
  },
  {
    name: "Azul UBL",
    token: "--color-ubl-blue",
    className: "bg-ubl-blue",
    swatchClass: "bg-ubl-blue",
    usage: "CTA principal de Matemática (com text-foreground), barras e marca.",
  },
  {
    name: "Azul UBL (texto)",
    token: "--color-ubl-blue-text",
    className: "text-ubl-blue-text",
    swatchClass: "bg-ubl-blue-text",
    usage: "Textos, links, ícones e StatusDot sobre fundo escuro.",
  },
  {
    name: "Azul UBL (superfície)",
    token: "--color-ubl-blue-surface",
    className: "bg-ubl-blue-surface",
    swatchClass: "bg-ubl-blue-surface",
    usage: "Superfície opaca para badges, abas e destaques discretos.",
  },
];

const SURFACE_STEPS = [
  { label: "background", token: "--background", cls: "bg-background" },
  { label: "sidebar", token: "--sidebar", cls: "bg-sidebar" },
  { label: "card", token: "--card", cls: "bg-card" },
  { label: "muted", token: "--muted", cls: "bg-muted" },
  { label: "popover", token: "--popover", cls: "bg-popover" },
  { label: "secondary", token: "--secondary", cls: "bg-secondary" },
  { label: "accent", token: "--accent", cls: "bg-accent" },
] as const;

const FEEDBACK_TOKENS: ReadonlyArray<ColorToken> = [
  {
    name: "Foreground",
    token: "--foreground",
    className: "text-foreground",
    swatchClass: "bg-foreground",
    usage: "Títulos e leitura principal.",
  },
  {
    name: "Muted Foreground",
    token: "--muted-foreground",
    className: "text-muted-foreground",
    swatchClass: "bg-muted-foreground",
    usage: "Metadados, descrições e ícones auxiliares.",
  },
  {
    name: "Warning",
    token: "--warning",
    className: "text-warning",
    swatchClass: "bg-warning",
    usage: "Avisos de beta e alertas de player (com bg-warning-surface).",
  },
  {
    name: "Warning Surface",
    token: "--warning-surface",
    className: "bg-warning-surface",
    swatchClass: "bg-warning-surface",
    usage: "Superfície opaca de avisos e badges de atenção.",
  },
  {
    name: "Destructive",
    token: "--destructive",
    className: "text-destructive",
    swatchClass: "bg-destructive",
    usage: "Erros e ações irreversíveis (com bg-destructive-surface).",
  },
  {
    name: "Destructive Surface",
    token: "--destructive-surface",
    className: "bg-destructive-surface",
    swatchClass: "bg-destructive-surface",
    usage: "Superfície opaca de erros e botões destrutivos.",
  },
];

const STATE_TOKENS: ReadonlyArray<{
  label: string;
  tone: "success" | "info" | "neutral" | "warning" | "destructive";
  badgeVariant: "success" | "info" | "secondary" | "warning" | "destructive";
}> = [
  { label: "Concluído", tone: "success", badgeVariant: "success" },
  { label: "Em andamento", tone: "info", badgeVariant: "info" },
  { label: "Não iniciada", tone: "neutral", badgeVariant: "secondary" },
  { label: "Beta / Atenção", tone: "warning", badgeVariant: "warning" },
  { label: "Erro", tone: "destructive", badgeVariant: "destructive" },
];

const NOOP_SUBSCRIBE = () => () => {};
const getEmptySnapshot = () => "";

const useCssVarValue = (token: string): string => {
  const getSnapshot = useCallback(
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue(token)
        .trim(),
    [token],
  );

  return useSyncExternalStore(NOOP_SUBSCRIBE, getSnapshot, getEmptySnapshot);
};

const SwatchCard = memo(({ item }: { item: ColorToken }) => {
  const [copied, setCopied] = useState(false);
  const resolvedValue = useCssVarValue(item.token);

  const handleCopy = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(item.className).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }, [item.className]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copiar classe ${item.className} (${item.name})`}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-border-subtle bg-card text-left transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div
        className={cn(
          "h-14 w-full border-b border-border-subtle",
          item.swatchClass,
        )}
      />
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">
            {item.name}
          </span>
          {copied ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-ubl-green-text" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100" />
          )}
        </div>

        <div className="space-y-1 rounded-md bg-sidebar px-2 py-1.5">
          <code aria-live="polite" className="block text-xs font-medium text-foreground">
            {copied ? "Copiado!" : item.token}
          </code>
          <code className="block text-[11px] tabular-nums text-muted-foreground">
            {resolvedValue || "—"}
          </code>
        </div>

        <code className="text-[11px] text-muted-foreground">
          {item.className}
        </code>

        <p className="mt-auto pt-1 text-xs leading-relaxed text-muted-foreground">
          {item.usage}
        </p>
      </div>
    </button>
  );
});

const SurfaceStepItem = memo(
  ({
    label,
    token,
    cls,
  }: {
    label: string;
    token: string;
    cls: string;
  }) => {
    const resolvedValue = useCssVarValue(token);

    return (
      <div
        className={cn(
          "flex min-h-24 flex-col justify-between gap-2 p-3 text-xs",
          cls,
        )}
      >
        <span className="font-semibold text-foreground">{label}</span>
        <div className="space-y-0.5">
          <code className="block text-[11px] text-muted-foreground">
            {token}
          </code>
          <code className="block text-[11px] tabular-nums text-foreground/85">
            {resolvedValue || "—"}
          </code>
        </div>
      </div>
    );
  },
);

const SurfaceStepsRow = memo(() => {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-border sm:grid-cols-4 lg:grid-cols-7">
      {SURFACE_STEPS.map((step) => (
        <SurfaceStepItem
          key={step.token}
          label={step.label}
          token={step.token}
          cls={step.cls}
        />
      ))}
    </div>
  );
});

export const ColorTokensSection = () => {
  return (
    <DesignSection
      id="cores"
      title="Paleta & Tokens Semânticos"
      description="Fonte única de verdade em src/styles/globals.css. Cada amostra lê a variável CSS e o valor OKLCH diretamente do navegador — sem valores duplicados no código."
    >
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Marca UBL (oficial + texto + superfície opaca)
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {BRAND_TOKENS.map((item) => (
            <SwatchCard key={item.token} item={item} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Escala contínua de superfícies (modo escuro)
        </h3>
        <SurfaceStepsRow />
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Texto e feedback
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {FEEDBACK_TOKENS.map((item) => (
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
              className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-card p-3.5"
            >
              <div className="space-y-1.5">
                <span className="block text-[11px] text-muted-foreground">
                  Minimalista
                </span>
                <StatusDot tone={state.tone}>{state.label}</StatusDot>
              </div>
              <div className="space-y-1.5 border-t border-border-subtle pt-2.5">
                <span className="block text-[11px] text-muted-foreground">
                  Badge sutil
                </span>
                <Badge variant={state.badgeVariant}>{state.label}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DesignSection>
  );
};
