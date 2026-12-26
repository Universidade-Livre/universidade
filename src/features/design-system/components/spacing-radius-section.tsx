import { DesignSection } from "@/features/design-system/components/design-section";

const RADII: ReadonlyArray<{ label: string; className: string; usage: string }> = [
  { label: "rounded-sm (6px)", className: "rounded-sm", usage: "Micro-tags, code" },
  { label: "rounded-md (8px)", className: "rounded-md", usage: "Botões, inputs, linhas" },
  { label: "rounded-lg (10px)", className: "rounded-lg", usage: "Alertas, painéis, dialogs" },
  { label: "rounded-xl (14px)", className: "rounded-xl", usage: "Cards e tiles" },
  { label: "rounded-2xl (18px)", className: "rounded-2xl", usage: "Dossiê e hero banners" },
  { label: "rounded-full", className: "rounded-full", usage: "Avatares, status dot, barras" },
];

const SPACING_STEPS: ReadonlyArray<{ token: string; px: string; widthClass: string }> = [
  { token: "1", px: "4px", widthClass: "w-1" },
  { token: "2", px: "8px", widthClass: "w-2" },
  { token: "3", px: "12px", widthClass: "w-3" },
  { token: "4", px: "16px", widthClass: "w-4" },
  { token: "6", px: "24px", widthClass: "w-6" },
  { token: "8", px: "32px", widthClass: "w-8" },
  { token: "12", px: "48px", widthClass: "w-12" },
  { token: "16", px: "64px", widthClass: "w-16" },
];

const CONTAINERS: ReadonlyArray<{ label: string; className: string; usage: string }> = [
  { label: "max-w-7xl (1280px)", className: "w-full", usage: "Navbar, banners, catálogo e dashboards." },
  { label: "max-w-5xl (1024px)", className: "w-4/5", usage: "Player de aula e leitura focada." },
  { label: "max-w-prose (~65ch)", className: "w-5/12", usage: "Parágrafos, descrições e documentos." },
  { label: "max-w-md (448px)", className: "w-[35%]", usage: "Formulários de login e cadastro." },
];

export const SpacingRadiusSection = () => {
  return (
    <DesignSection
      id="geometria"
      title="Espaçamento, Raios & Elevação"
      description="Raios diferentes comunicam hierarquia de contêineres — em vez de arredondar tudo igual. Profundidade nasce da diferença de tom entre superfícies e borda fina de 1px."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Hierarquia de raios de borda
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {RADII.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3"
              >
                <div
                  className={`h-12 w-full border border-ubl-blue/60 bg-secondary ${item.className}`}
                />
                <p className="text-xs font-medium text-foreground">
                  {item.label}
                </p>
                <p className="text-[11px] text-muted-foreground">{item.usage}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Escala de espaçamento (base 4px)
          </h3>
          <div className="space-y-2.5 rounded-xl border border-border bg-card p-4">
            {SPACING_STEPS.map((step) => (
              <div key={step.token} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-medium tabular-nums text-foreground">
                  {step.token}
                </span>
                <span className="w-10 tabular-nums text-muted-foreground">
                  {step.px}
                </span>
                <div
                  className={`h-3 rounded-sm bg-ubl-green/80 ${step.widthClass}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Variações de borda (quando usar cada uma)
        </h3>
        <div className="grid grid-cols-1 gap-4 rounded-xl bg-background p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2 rounded-xl bg-card p-4">
            <p className="text-xs font-semibold text-foreground">
              Sem borda (border-0)
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Separação apenas por degrau de fundo. Ideal para métricas, ícones internos e blocos aninhados.
            </p>
            <div className="rounded-md bg-muted px-2.5 py-1.5 text-[11px] text-foreground/85">
              Filho sem borda
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-border-subtle bg-card p-4">
            <p className="text-xs font-semibold text-foreground">
              Sutil (5%) · border-border-subtle
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Contorno quase invisível para cards de disciplina, recursos e linhas de lista.
            </p>
            <div className="rounded-md bg-muted px-2.5 py-1.5 text-[11px] text-foreground/85">
              Filho sem borda
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-foreground">
              Padrão (9%) · border-border
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Divisórias estruturais (navbar, sidebar, separadores) e cards principais isolados.
            </p>
            <div className="rounded-md bg-muted px-2.5 py-1.5 text-[11px] text-foreground/85">
              Filho sem borda
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-border-strong bg-card p-4">
            <p className="text-xs font-semibold text-foreground">
              Destaque (16%) · border-border-strong
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Apenas em hover, foco ativo ou contornos tracejados (empty states).
            </p>
            <div className="rounded-md bg-muted px-2.5 py-1.5 text-[11px] text-foreground/85">
              Filho sem borda
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Elevação por superfície (sem bordas aninhadas)
          </h3>
          <div className="rounded-xl bg-background p-4">
            <p className="mb-3 text-xs text-muted-foreground">
              Nível 0 — <code>bg-background</code>
            </p>
            <div className="rounded-xl border border-border-subtle bg-card p-4">
              <p className="mb-3 text-xs text-muted-foreground">
                Nível 1 — <code>bg-card border-border-subtle</code>
              </p>
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-xs text-foreground">
                  Nível 2 — <code>bg-secondary</code> (sem borda dentro do card)
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Larguras de container
          </h3>
          <div className="space-y-3 rounded-xl border border-border bg-card p-4">
            {CONTAINERS.map((c) => (
              <div key={c.label} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-foreground">{c.label}</span>
                  <span className="text-muted-foreground">{c.usage}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-background">
                  <div
                    className={`h-full rounded-full bg-ubl-blue/80 ${c.className}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DesignSection>
  );
};
