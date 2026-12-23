"use client";

import Navigation from "@/shared/components/layout/navbar/navigation/navigation";
import NavigationMobile from "@/shared/components/layout/navbar/navigation/navigation-mobile";
import { isStudyWorkspacePath } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavbarAccount } from "./navbar-account";

export const Navbar = () => {
  const pathname = usePathname();
  const isCourseWorkspace = isStudyWorkspacePath(pathname);

  return (
    <header className="h-14 border-b border-border bg-card">
      <div
        className={cn(
          "mx-auto flex h-full w-full items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]",
          isCourseWorkspace ? "max-w-none" : "max-w-7xl",
        )}
      >
        <Link
          href="/"
          aria-label="Universidade Brasileira Livre — Página inicial"
          className="group flex shrink-0 items-center justify-self-start rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex flex-col leading-none">
            <span className="bg-linear-to-r from-ubl-green via-ubl-blue to-ubl-blue bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-[1.75rem]">
              UBL
            </span>
            <span className="hidden text-[10px] font-medium tracking-wide text-zinc-400 xl:block">
              Universidade Brasileira Livre
            </span>
          </div>
        </Link>

        <Navigation className="hidden md:flex" />

        <div className="flex min-w-0 shrink-0 items-center justify-self-end gap-2 sm:gap-3">
          <NavbarAccount />
          <NavigationMobile />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
