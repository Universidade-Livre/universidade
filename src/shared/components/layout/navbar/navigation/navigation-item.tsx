"use client";

import {
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/shared/components/ui/navigation-menu";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface NavigationItem {
  href: string;
  children: ReactNode;
}

export const NavigationItem = ({
  href,
  children,
}: NavigationItem) => {
  const pathname: string = usePathname();

  return (
    <NavigationMenuItem>
      <NavigationMenuLink asChild>
        <Link
          href={href}
          aria-current={
            pathname === href ||
            (href !== "/" && pathname.startsWith(href + "/")) ||
            (href === "/meu-curso" &&
              (pathname.startsWith("/aulas/") ||
                pathname.startsWith("/disciplinas/")))
              ? "page"
              : undefined
          }
          className="
            flex
            flex-row
            gap-2
            items-center
            group/nav-item
            rounded-lg
            px-3
            py-1.5
            text-sm
            font-medium
            text-zinc-400
            transition-colors
            hover:bg-zinc-800/70
            hover:text-blue-400
            focus:bg-zinc-800/70
            focus-visible:bg-zinc-800/70
            focus-visible:text-blue-400
            aria-[current=page]:bg-zinc-800/90
            aria-[current=page]:text-blue-400
          "
        >
          {children}
        </Link>
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
};

export default NavigationItem;
