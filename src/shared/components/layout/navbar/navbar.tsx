"use client";

import NavbarAccount from "@/shared/components/layout/navbar/navbar-account";
import Navigation from "@/shared/components/layout/navbar/navigation/navigation";
import NavigationMobile from "@/shared/components/layout/navbar/navigation/navigation-mobile";
import { isStudyWorkspacePath } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const Navbar = () => {
  const pathname = usePathname();
  const isCourseWorkspace = isStudyWorkspacePath(pathname);

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-secondary bg-card/95 backdrop-blur-md">
      <div
        className={cn(
          "mx-auto grid h-full w-full grid-cols-[auto_1fr] items-center px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]",
          isCourseWorkspace ? "max-w-none" : "max-w-7xl",
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2 justify-self-start rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            UBL
          </span>
        </Link>
        <Navigation className="hidden md:flex" />
        <div className="flex items-center justify-self-end gap-2 sm:gap-3">
          <NavbarAccount />
          <NavigationMobile />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
