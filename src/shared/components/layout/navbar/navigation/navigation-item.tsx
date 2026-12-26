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
            text-muted-foreground
            transition-colors
            hover:bg-secondary
            hover:text-ubl-blue-text
            focus:bg-secondary
            focus-visible:bg-secondary
            focus-visible:text-ubl-blue-text
            aria-[current=page]:bg-secondary
            aria-[current=page]:text-ubl-blue-text
          "
        >
          {children}
        </Link>
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
};

export default NavigationItem;
