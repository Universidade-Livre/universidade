import type {
  IsometricDomain,
  IsometricPalette,
} from "@/features/progress/components/workspace/dashboard/isometric-art/types";

export const ISOMETRIC_DOMAINS: ReadonlyArray<{
  id: IsometricDomain;
  label: string;
}> = [
  { id: "computacao", label: "Computação" },
  { id: "matematica", label: "Matemática" },
  { id: "ia", label: "IA & Dados" },
  { id: "fisica", label: "Física" },
] as const;

export const DOMAIN_PALETTES: Readonly<
  Record<IsometricDomain, IsometricPalette>
> = {
  ia: {
    bg: "#19162b",
    gridStroke: "rgba(196, 181, 253, 0.14)",
    topFill: "#ddd6fe",
    leftFill: "#8b5cf6",
    rightFill: "#6d28d9",
    accentTop: "#d9f99d",
    accentSide: "#a3e635",
    stroke: "#1e1b4b",
  },
  computacao: {
    bg: "#10231f",
    gridStroke: "rgba(110, 231, 183, 0.14)",
    topFill: "#d1fae5",
    leftFill: "#34d399",
    rightFill: "#059669",
    accentTop: "#bae6fd",
    accentSide: "#38bdf8",
    stroke: "#062c22",
  },
  matematica: {
    bg: "#111e30",
    gridStroke: "rgba(147, 197, 253, 0.14)",
    topFill: "#e0f2fe",
    leftFill: "#38bdf8",
    rightFill: "#0284c7",
    accentTop: "#fde68a",
    accentSide: "#f59e0b",
    stroke: "#0c2340",
  },
  fisica: {
    bg: "#231914",
    gridStroke: "rgba(253, 186, 116, 0.15)",
    topFill: "#ffedd5",
    leftFill: "#fb923c",
    rightFill: "#c2410c",
    accentTop: "#bae6fd",
    accentSide: "#38bdf8",
    stroke: "#3b1708",
  },
};

const DOMAIN_KEYWORDS: ReadonlyArray<{
  domain: IsometricDomain;
  keywords: readonly string[];
}> = [
  {
    domain: "fisica",
    keywords: ["fisica", "quantica", "mecanica", "eletromagnet"],
  },
  {
    domain: "ia",
    keywords: [
      "inteligencia artificial",
      "aprendizado de maquina",
      "machine learning",
      "ciencia de dados",
      "deep learning",
      "llm",
      "rag",
      "agentes",
    ],
  },
  {
    domain: "matematica",
    keywords: [
      "matem",
      "calculo",
      "algebra",
      "geometria",
      "probabilidade",
      "estatistica",
      "topologia",
      "equacoes",
      "aneis",
      "corpos",
      "conjuntos",
      "analise",
    ],
  },
];

export const normalizeArtKey = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const inferDomainForSubject = (
  slug: string,
  name: string,
  category?: string | null,
): IsometricDomain => {
  const normalized = normalizeArtKey(`${slug} ${name} ${category ?? ""}`);

  for (const rule of DOMAIN_KEYWORDS) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword))) {
      return rule.domain;
    }
  }

  return "computacao";
};
