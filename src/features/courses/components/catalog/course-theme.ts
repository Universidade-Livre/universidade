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
  buttonVariant: "brand" | "brand-blue" | "default";
}

const COURSE_THEMES: Record<string, CourseVisualTheme> = {
  "ciencia-da-computacao": {
    image: bannerCCImg,
    tagline:
      "Da arquitetura de computadores e algoritmos até sistemas distribuídos, compiladores e engenharia de software.",
    accentBar: "bg-ubl-green",
    accentText: "text-ubl-green-text",
    accentPill: "border-transparent bg-ubl-green-surface text-ubl-green-text",
    activeTab: "border-ubl-green/35 bg-ubl-green-surface text-foreground",
    buttonPrimary: "bg-ubl-green text-background hover:bg-ubl-green/90",
    buttonVariant: "brand",
  },
  matematica: {
    image: bannerMathImg,
    tagline:
      "Fundamentos de lógica, cálculo, álgebra linear e probabilidade para base teórica sólida e computação.",
    accentBar: "bg-ubl-blue",
    accentText: "text-ubl-blue-text",
    accentPill: "border-transparent bg-ubl-blue-surface text-ubl-blue-text",
    activeTab: "border-ubl-blue/35 bg-ubl-blue-surface text-foreground",
    buttonPrimary: "bg-ubl-blue text-foreground hover:bg-ubl-blue/90",
    buttonVariant: "brand-blue",
  },
};

const DEFAULT_THEME: CourseVisualTheme = {
  image: bannerStudyImg,
  tagline:
    "Currículo aberto estruturado por etapas, aulas em vídeo e bibliografia gratuita.",
  accentBar: "bg-muted-foreground",
  accentText: "text-foreground",
  accentPill: "border-border bg-secondary text-foreground",
  activeTab: "border-border-strong bg-secondary text-foreground",
  buttonPrimary: "bg-accent text-foreground hover:bg-foreground/15",
  buttonVariant: "default",
};

export const getCourseVisualTheme = (slug: string): CourseVisualTheme =>
  COURSE_THEMES[slug] ?? DEFAULT_THEME;
