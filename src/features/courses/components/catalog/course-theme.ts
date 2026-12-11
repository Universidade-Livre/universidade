import bannerCCImg from "@/assets/bannerCC.png";
import bannerMathImg from "@/assets/bannerMath.jpeg";
import bannerStudyImg from "@/assets/bannerStudy.jpeg";
import { StaticImageData } from "next/image";

export interface CourseVisualTheme {
  image: StaticImageData;
  tagline: string;
  accentBar: string;
  accentText: string;
  accentPill: string;
  activeTab: string;
  buttonPrimary: string;
}

const COURSE_THEMES: Record<string, CourseVisualTheme> = {
  "ciencia-da-computacao": {
    image: bannerCCImg,
    tagline:
      "Da arquitetura de computadores e algoritmos até sistemas distribuídos, compiladores e engenharia de software.",
    accentBar: "bg-ubl-green",
    accentText: "text-emerald-300",
    accentPill: "border-emerald-500/35 bg-emerald-500/10 text-emerald-200",
    activeTab: "border-emerald-400/70 bg-emerald-500/15 text-emerald-100",
    buttonPrimary: "bg-ubl-green text-zinc-950 hover:bg-emerald-400",
  },
  matematica: {
    image: bannerMathImg,
    tagline:
      "Fundamentos de lógica, cálculo, álgebra linear e probabilidade para base teórica sólida e computação.",
    accentBar: "bg-ubl-blue",
    accentText: "text-sky-300",
    accentPill: "border-sky-500/35 bg-sky-500/10 text-sky-200",
    activeTab: "border-sky-400/70 bg-sky-500/15 text-sky-100",
    buttonPrimary: "bg-sky-400 text-zinc-950 hover:bg-sky-300",
  },
};

const DEFAULT_THEME: CourseVisualTheme = {
  image: bannerStudyImg,
  tagline: "Currículo aberto estruturado por etapas, aulas em vídeo e bibliografia gratuita.",
  accentBar: "bg-zinc-400",
  accentText: "text-zinc-200",
  accentPill: "border-zinc-500/40 bg-zinc-800/60 text-zinc-200",
  activeTab: "border-zinc-400/70 bg-zinc-800 text-zinc-100",
  buttonPrimary: "bg-zinc-100 text-zinc-950 hover:bg-zinc-200",
};

export const getCourseVisualTheme = (slug: string): CourseVisualTheme =>
  COURSE_THEMES[slug] ?? DEFAULT_THEME;
