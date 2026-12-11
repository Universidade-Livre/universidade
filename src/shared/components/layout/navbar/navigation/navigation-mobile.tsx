import Navigation from "@/shared/components/layout/navbar/navigation/navigation";
import { Menu } from "lucide-react";

export const NavigationMobile = () => {
  return (
    <details className="relative flex items-center md:hidden">
      <summary
        aria-label="Abrir menu de navegação"
        className="inline-flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800"
      >
        <Menu size={18} />
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-zinc-800 bg-card p-3 shadow-xl shadow-black/50">
        <Navigation mobile />
      </div>
    </details>
  );
};

export default NavigationMobile;
