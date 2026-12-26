"use client";

import bannerStudyImg from "@/assets/bannerStudy.jpeg";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { routes } from "@/shared/lib/routes";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

interface CatalogHeroBannerProps {
  totalSubjects: number;
}

export const CatalogHeroBanner = memo(
  ({ totalSubjects }: CatalogHeroBannerProps) => {
    return (
      <section className="relative w-full overflow-hidden border-b border-border bg-card">
        <Image
          src={bannerStudyImg}
          alt=""
          aria-hidden="true"
          preload
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-background via-background/85 to-ubl-blue/30"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-10">
          <div className="space-y-2">
            <Badge variant="success">Catálogo aberto · UBL</Badge>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Explore o catálogo de cursos
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              {`${totalSubjects} cursos gratuitos em Computação, Matemática e especializações — estude no seu ritmo ou siga uma trilha completa.`}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Button variant="default" size="sm" asChild>
              <a href="#todos-os-cursos">
                <span>Explorar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={routes.curriculum()}>Ver grade</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  },
);
