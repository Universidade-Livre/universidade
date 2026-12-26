"use client";

import { DesignSection } from "@/features/design-system/components/design-section";
import {
  ISOMETRIC_DOMAINS,
  ISOMETRIC_MOTIFS,
  SubjectIsometricArt,
  type IsometricDomain,
} from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { useState } from "react";

type PalettePreviewMode = "default" | IsometricDomain;
type DomainFilterMode = "all" | IsometricDomain;

const DOMAIN_BADGE_VARIANT: Record<
  IsometricDomain,
  "success" | "info" | "default" | "warning"
> = {
  computacao: "success",
  matematica: "info",
  ia: "default",
  fisica: "warning",
};

const DOMAIN_LABEL: Record<IsometricDomain, string> = {
  computacao: "Computação",
  matematica: "Matemática",
  ia: "IA & Dados",
  fisica: "Física",
};

export const IsometricArtsSection = () => {
  const [paletteMode, setPaletteMode] = useState<PalettePreviewMode>("default");
  const [domainFilter, setDomainFilter] = useState<DomainFilterMode>("all");

  const visibleMotifs =
    domainFilter === "all"
      ? ISOMETRIC_MOTIFS
      : ISOMETRIC_MOTIFS.filter(
          (motif) => motif.defaultDomain === domainFilter,
        );

  return (
    <DesignSection
      id="isometric-arts"
      title={`Artes Isométricas (${ISOMETRIC_MOTIFS.length})`}
      description="Registro completo de todas as artes de SubjectIsometricArt. Alterne a paleta para testar contraste em cada domínio ou filtre por área padrão."
    >
      <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
          <legend className="sr-only">Filtrar por área</legend>
          <span className="mr-1 text-xs font-medium text-muted-foreground">
            Filtrar área:
          </span>
          <Button
            type="button"
            size="sm"
            aria-pressed={domainFilter === "all"}
            variant={domainFilter === "all" ? "default" : "secondary"}
            onClick={() => setDomainFilter("all")}
          >
            {`Todas (${ISOMETRIC_MOTIFS.length})`}
          </Button>
          {ISOMETRIC_DOMAINS.map((domain) => {
            const count = ISOMETRIC_MOTIFS.filter(
              (item) => item.defaultDomain === domain.id,
            ).length;
            return (
              <Button
                key={domain.id}
                type="button"
                size="sm"
                aria-pressed={domainFilter === domain.id}
                variant={domainFilter === domain.id ? "default" : "secondary"}
                onClick={() => setDomainFilter(domain.id)}
              >
                {`${domain.label} (${count})`}
              </Button>
            );
          })}
        </fieldset>

        <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
          <legend className="sr-only">Testar paleta de cores</legend>
          <span className="mr-1 text-xs font-medium text-muted-foreground">
            Paleta:
          </span>
          <Button
            type="button"
            size="sm"
            aria-pressed={paletteMode === "default"}
            variant={paletteMode === "default" ? "default" : "secondary"}
            onClick={() => setPaletteMode("default")}
          >
            Padrão
          </Button>
          {ISOMETRIC_DOMAINS.map((domain) => (
            <Button
              key={domain.id}
              type="button"
              size="sm"
              aria-pressed={paletteMode === domain.id}
              variant={paletteMode === domain.id ? "default" : "secondary"}
              onClick={() => setPaletteMode(domain.id)}
            >
              {domain.label}
            </Button>
          ))}
        </fieldset>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleMotifs.map((motif) => {
          const activeDomain =
            paletteMode === "default" ? motif.defaultDomain : paletteMode;

          return (
            <article
              key={motif.id}
              className="flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-card"
            >
              <SubjectIsometricArt
                motif={motif.id}
                domain={activeDomain}
                className="h-32 w-full shrink-0 border-b border-border-subtle"
              />

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {motif.label}
                    </h3>
                    <Badge variant={DOMAIN_BADGE_VARIANT[motif.defaultDomain]}>
                      {DOMAIN_LABEL[motif.defaultDomain]}
                    </Badge>
                  </div>

                  <p className="font-mono text-xs text-ubl-blue-text">
                    {motif.id}
                  </p>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {motif.description}
                  </p>
                </div>

                {motif.keywords.length > 0 ? (
                  <div className="flex flex-wrap gap-1 border-t border-border-subtle pt-2.5">
                    {motif.keywords.slice(0, 4).map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {keyword}
                      </span>
                    ))}
                    {motif.keywords.length > 4 ? (
                      <span className="px-1 py-0.5 text-[11px] tabular-nums text-muted-foreground">
                        {`+${motif.keywords.length - 4}`}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </DesignSection>
  );
};
