import bannerSimpleImg from "@/assets/bannerSimple.png";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import {
  Binary,
  BookOpen,
  BrainCircuit,
  Calculator,
  Map,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";

const HERO_TYPEWRITER_WORDS = [
  { text: "Estude," },
  { text: "pratique" },
  { text: "e" },
  { text: "construa." },
];

const TypewriterEffect = dynamic(
  () =>
    import("@/shared/components/ui/typewriter-effect").then(
      (mod) => mod.TypewriterEffect,
    ),
  {
    loading: () => (
      <span className="text-lg font-semibold text-white sm:text-2xl md:text-3xl lg:text-4xl">
        Estude, pratique e construa.
      </span>
    ),
  },
);

const INTEGRATED_TRACKS = [
  {
    slug: "ciencia-da-computacao",
    label: "Ciência da Computação",
    icon: Binary,
  },
  {
    slug: "matematica",
    label: "Matemática",
    icon: Calculator,
  },
  {
    slug: "inteligencia-artificial",
    label: "Inteligência Artificial",
    icon: BrainCircuit,
  },
] as const;

export const HomeHero = () => {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col items-center justify-center gap-10 px-6 py-10 sm:gap-12 sm:px-10 sm:py-12 md:min-h-[calc(100svh-3.5rem)] md:flex-row md:gap-16 md:py-0 lg:px-14">
      <div className="order-last flex flex-1 flex-col items-center text-center md:order-0 md:items-start md:text-left">
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
          {INTEGRATED_TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <Link
                key={track.slug}
                href={routes.myCourse(track.slug)}
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
              >
                <Icon className="h-3.5 w-3.5 text-ubl-green" />
                <span>{track.label}</span>
              </Link>
            );
          })}
        </div>

        <h1 className="mb-5 bg-linear-to-br from-ubl-green to-ubl-blue bg-clip-text text-[2.75rem] leading-none font-semibold tracking-[-0.03em] text-transparent sm:mb-6 sm:text-5xl sm:leading-[0.95] md:text-[4.8rem] lg:text-[5.3rem]">
          Universidade{" "}
          <span className="whitespace-nowrap">Brasileira Livre</span>
        </h1>

        <p className="max-w-2xl text-base leading-relaxed font-light text-zinc-200/90 sm:text-lg md:text-xl">
          Formações universitárias abertas e integradas em{" "}
          <span className="font-semibold text-zinc-50">
            Computação, Matemática e Inteligência Artificial
          </span>
          , organizadas por etapas com aulas, leituras técnicas, laboratórios práticos, questões comentadas, bibliografia e comunidade.
        </p>

        <div className="mt-6 sm:mt-7">
          <TypewriterEffect
            words={HERO_TYPEWRITER_WORDS}
            className="text-left text-lg font-semibold sm:text-2xl md:text-3xl"
            cursorClassName="bg-ubl-blue h-4 sm:h-5 md:h-7"
          />
        </div>

        <div className="mx-auto mt-8 grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:mx-0">
          <Button
            asChild
            size="lg"
            className="h-12 rounded-xl bg-zinc-100 font-semibold text-zinc-950 hover:bg-white sm:h-13"
          >
            <Link href={routes.myCourse()} className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="text-base">Acessar portal de estudos</span>
            </Link>
          </Button>

          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 rounded-xl border-zinc-800 bg-zinc-900/80 text-zinc-100 hover:bg-zinc-800 sm:h-13"
          >
            <Link
              href={routes.curriculum()}
              className="flex items-center gap-2"
            >
              <Map className="h-4 w-4 text-ubl-green" />
              <span className="text-base">Explorar grade curricular</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="order-first flex w-full flex-1 items-center justify-center md:order-0">
        <Image
          src={bannerSimpleImg}
          alt="Banner Universidade Brasileira Livre"
          preload
          className="h-auto w-full max-w-48 object-contain sm:max-w-xs md:max-w-md lg:max-w-lg"
        />
      </div>
    </section>
  );
};

export default HomeHero;
