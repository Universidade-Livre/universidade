import type { ReactNode } from "react";

export type IsometricDomain = "computacao" | "matematica" | "ia" | "fisica";

export interface IsometricPalette {
  bg: string;
  gridStroke: string;
  topFill: string;
  leftFill: string;
  rightFill: string;
  accentTop: string;
  accentSide: string;
  stroke: string;
}

export interface IsometricMotifDefinition<Id extends string = string> {
  id: Id;
  label: string;
  description: string;
  defaultDomain: IsometricDomain;
  /** Ordered slug substrings (normalized without accents) that map to this motif. */
  keywords: readonly string[];
  /** Exact normalized slug matches that map to this motif. */
  exactSlugs?: readonly string[];
  render: (palette: IsometricPalette) => ReactNode;
}
