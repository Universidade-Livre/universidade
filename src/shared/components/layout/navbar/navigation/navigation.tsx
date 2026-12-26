import NavigationIcon from "@/shared/components/layout/navbar/navigation/navigation-icon";
import { NavigationItem } from "@/shared/components/layout/navbar/navigation/navigation-item";
import {
  NavigationMenu,
  NavigationMenuList,
} from "@/shared/components/ui/navigation-menu";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { BookMarked, Compass, Home, Map } from "lucide-react";

interface NavigationProps {
  mobile?: boolean;
  className?: string;
}

const items = [
  { label: "Home", href: routes.home(), icon: Home },
  { label: "Disciplinas", href: routes.subjects(), icon: Compass },
  { label: "Grade Curricular", href: routes.curriculum(), icon: Map },
  { label: "Meu Curso", href: routes.myCourse(), icon: BookMarked },
];

export const Navigation = ({
  mobile = false,
  className,
}: NavigationProps) => {
  return (
    <NavigationMenu
      className={cn(
        "justify-self-center",
        mobile && "w-full max-w-none justify-start",
        className,
      )}
    >
      <NavigationMenuList
        className={cn(
          "gap-1 font-sans whitespace-nowrap lg:gap-1.5",
          mobile && "w-full flex-col items-stretch gap-1",
        )}
      >
        {items.map((item) => (
          <NavigationItem key={item.href} href={item.href}>
            <NavigationIcon icon={item.icon} />
            <span className="whitespace-nowrap">{item.label}</span>
          </NavigationItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
};

export default Navigation;
