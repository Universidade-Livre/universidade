import Navigation from "@/shared/components/layout/navbar/navigation/navigation";
import { Menu } from "lucide-react";

export const NavigationMobile = () => {
  return (
    <details className="relative flex items-center md:hidden">
      <summary
        aria-label="Abrir menu de navegação"
        className="inline-flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-secondary text-foreground transition-colors hover:bg-accent [&::-webkit-details-marker]:hidden"
      >
        <Menu size={18} />
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-border bg-card p-2.5 shadow-lg shadow-black/40">
        <Navigation mobile />
      </div>
    </details>
  );
};

export default NavigationMobile;
