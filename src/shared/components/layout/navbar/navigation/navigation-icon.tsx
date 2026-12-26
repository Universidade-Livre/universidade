import { LucideIcon } from "lucide-react";

interface NavigationIconProps {
  icon: LucideIcon;
}

export const NavigationIcon = ({
  icon: Icon,
}: NavigationIconProps) => {
  return (
    <Icon
      className="
        text-muted-foreground
        transition-colors
        group-hover/nav-item:text-ubl-blue-text
        group-focus/nav-item:text-ubl-blue-text
        group-focus-visible/nav-item:text-ubl-blue-text
        group-aria-[current=page]/nav-item:text-ubl-blue-text
      "
    />
  );
};

export default NavigationIcon;
