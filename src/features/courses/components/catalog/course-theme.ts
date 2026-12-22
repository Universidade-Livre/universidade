import bannerCCImg from "@/assets/bannerCC.png";
import bannerMathImg from "@/assets/bannerMath.jpeg";
import bannerStudyImg from "@/assets/bannerStudy.jpeg";
import { StaticImageData } from "next/image";

export interface CourseVisualTheme {
  image: StaticImageData;
  domain: "computacao" | "matematica" | "ia";
  codePrefix: string;
  areaLabel: string;
  tagline: string;
  accentBar: string;
  accentText: string;
  accentDot: string;
  accentPill: string;
  activeTab: string;
  buttonPrimary: string;
}

const COURSE_THEMES: Record<string, CourseVisualTheme> = {
  "ciencia-da-computacao": {
    image: bannerCCImg,
    domain: "computacao",
    codePrefix: "CC",
    areaLabel: "Computação & Sistemas",
    tagline:
      "Formação aberta em arquitetura de computadores, algoritmos, estruturas de dados, sistemas operacionais, redes e compiladores.",
    accentBar: "bg-ubl-green",
    accentText: "text-emerald-400",
    accentDot: "bg-emerald-400",
    accentPill: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    activeTab: "border-zinc-700 bg-zinc-800/90 text-zinc-50",
    buttonPrimary: "bg-zinc-100 text-zinc-950 hover:bg-white",
  },
  matematica: {
    image: bannerMathImg,
    domain: "matematica",
    codePrefix: "MAT",
    areaLabel: "Matemática Universitária",
    tagline:
      "Formação rigorosa em lógica, cálculo, álgebra linear, análise real e complexa, estruturas algébricas, topologia e probabilidade.",
    accentBar: "bg-ubl-blue",
    accentText: "text-sky-400",
    accentDot: "bg-sky-400",
    accentPill: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    activeTab: "border-zinc-700 bg-zinc-800/90 text-zinc-50",
    buttonPrimary: "bg-zinc-100 text-zinc-950 hover:bg-white",
  },
  "inteligencia-artificial": {
    image: bannerStudyImg,
    domain: "ia",
    codePrefix: "IA",
    areaLabel: "Trilha Integrada · Computação + Matemática + IA",
    tagline:
      "Currículo integrado unindo base matemática, algoritmos, redes neurais profundas, LLMs, recuperação vetorial (RAG) e agentes.",
    accentBar: "bg-teal-400",
    accentText: "text-teal-300",
    accentDot: "bg-teal-400",
    accentPill: "border-teal-500/30 bg-teal-500/10 text-teal-200",
    activeTab: "border-zinc-700 bg-zinc-800/90 text-zinc-50",
    buttonPrimary: "bg-zinc-100 text-zinc-950 hover:bg-white",
  },
};

const DEFAULT_THEME: CourseVisualTheme = {
  image: bannerStudyImg,
  domain: "computacao",
  codePrefix: "UBL",
  areaLabel: "Currículo Aberto",
  tagline:
    "Currículo universitário aberto estruturado em etapas, videoaulas, textos técnicos, laboratórios práticos, questões e bibliografia.",
  accentBar: "bg-zinc-400",
  accentText: "text-zinc-200",
  accentDot: "bg-zinc-300",
  accentPill: "border-zinc-700 bg-zinc-800/70 text-zinc-200",
  activeTab: "border-zinc-700 bg-zinc-800/90 text-zinc-50",
  buttonPrimary: "bg-zinc-100 text-zinc-950 hover:bg-white",
};

export const getCourseVisualTheme = (slug: string): CourseVisualTheme =>
  COURSE_THEMES[slug] ?? DEFAULT_THEME;
