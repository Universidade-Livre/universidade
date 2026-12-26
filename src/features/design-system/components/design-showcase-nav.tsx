"use client";

import { cn } from "@/shared/lib/utils";
import { useEffect, useState } from "react";

interface NavItem {
  id: string;
  label: string;
}

const DESIGN_NAV_ITEMS: ReadonlyArray<NavItem> = [
  { id: "identidade", label: "Identidade" },
  { id: "cores", label: "Paleta & Tokens" },
  { id: "tipografia", label: "Tipografia" },
  { id: "geometria", label: "Espaço & Raios" },
  { id: "componentes", label: "Componentes UI" },
  { id: "cards", label: "Cards Customizados" },
  { id: "isometric-arts", label: "Artes Isométricas" },
  { id: "layout", label: "Layout & Navegação" },
  { id: "diretrizes", label: "Diretrizes & Revisão" },
];

export const DesignShowcaseNav = () => {
  const [activeId, setActiveId] = useState<string>(DESIGN_NAV_ITEMS[0].id);

  useEffect(() => {
    const sections = DESIGN_NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 },
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Seções do guia visual" className="lg:sticky lg:top-28">
      <p className="mb-3 hidden text-xs font-medium text-muted-foreground lg:block">
        Índice do guia
      </p>
      <ul className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-x-visible lg:pb-0">
        {DESIGN_NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "block rounded-md border px-3 py-1.5 text-xs font-medium transition-colors lg:text-sm",
                  isActive
                    ? "border-border bg-card text-foreground"
                    : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
