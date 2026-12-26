import { DesignSection } from "@/features/design-system/components/design-section";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert";
import { Info } from "lucide-react";

const TYPE_SCALE: ReadonlyArray<{
  role: string;
  spec: string;
  sample: string;
  className: string;
}> = [
  {
    role: "Display / Hero",
    spec: "36–48px · Bold · tracking-tight",
    sample: "Estude ciência e matemática sem barreiras.",
    className: "text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl",
  },
  {
    role: "Título de página (h1)",
    spec: "24–30px · Bold · tracking-tight",
    sample: "Ciência da Computação",
    className: "text-2xl font-bold tracking-tight text-foreground sm:text-3xl",
  },
  {
    role: "Título de seção (h2)",
    spec: "20–24px · Semibold · tracking-tight",
    sample: "Etapa 1 — Fundamentos",
    className:
      "text-xl font-semibold tracking-tight text-foreground sm:text-2xl",
  },
  {
    role: "Título de card (h3)",
    spec: "16–18px · Semibold · leading-snug",
    sample: "Introdução à Ciência da Computação com Python I",
    className:
      "text-base font-semibold leading-snug text-foreground sm:text-lg",
  },
  {
    role: "Corpo de texto",
    spec: "14px · Regular · leading-relaxed · max-w-prose",
    sample:
      "Um currículo aberto organizado em etapas progressivas, reunindo aulas em vídeo, bibliografia recomendada e acompanhamento local de progresso.",
    className: "max-w-prose text-sm leading-relaxed text-foreground",
  },
  {
    role: "Metadado / Contador",
    spec: "12px · Medium · tabular-nums",
    sample: "5 disciplinas · 93 aulas · 30h 33min · 68% concluído",
    className: "text-xs font-medium tabular-nums text-muted-foreground",
  },
];

export const TypographySection = () => {
  return (
    <DesignSection
      id="tipografia"
      title="Tipografia & Escala"
      description="Hierarquia clara para leitura prolongada. A família Exo 2 carrega a identidade técnica-acadêmica da UBL, enquanto números sempre usam tabular-nums para alinhamento vertical."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Família principal (--font-sans)</p>
          <p className="mt-2 font-sans text-3xl font-bold tracking-tight text-foreground">
            Exo 2
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Títulos, navegação, botões e texto de interface. Geométrica, nítida em tamanhos pequenos e com ótima legibilidade em tela escura.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">
            Família secundária (--font-mono atual)
          </p>
          <p className="mt-2 font-mono text-3xl font-medium tracking-tight text-foreground tabular-nums">
            Roboto · 0123456789
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Atualmente vinculada a <code>--font-mono</code> no CSS. Útil para leitura neutra e dígitos, mas não é monoespaçada.
          </p>
        </div>
      </div>

      <Alert className="border-border bg-card">
        <Info className="h-4 w-4 text-amber-400" />
        <AlertTitle className="text-foreground">
          Decisão tipográfica para sua avaliação
        </AlertTitle>
        <AlertDescription className="text-muted-foreground">
          No <code>globals.css</code> atual, <code>--font-mono</code> aponta para <code>Roboto</code> (que é sans-serif). Podemos adicionar <code>JetBrains Mono</code> para código/IDs reais ou manter apenas <code>Exo 2</code> + <code>Roboto</code> (títulos em Exo 2, corpo em Roboto).
        </AlertDescription>
      </Alert>

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {TYPE_SCALE.map((entry) => (
          <div
            key={entry.role}
            className="grid grid-cols-1 gap-2 p-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-baseline lg:gap-6"
          >
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-foreground">
                {entry.role}
              </p>
              <p className="text-xs text-muted-foreground">{entry.spec}</p>
            </div>
            <p className={entry.className}>{entry.sample}</p>
          </div>
        ))}
      </div>
    </DesignSection>
  );
};
