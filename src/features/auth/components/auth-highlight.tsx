import { cn } from "@/shared/lib/utils";
import type { ReactNode } from "react";

interface AuthHighlightProps {
  className?: string;
  children: ReactNode;
}

export const AuthHighlight = ({
  className,
  children,
}: AuthHighlightProps) => {
  return (
    <aside
      className={cn(
        "hidden bg-sidebar p-10 md:flex md:flex-col md:justify-between",
        className,
      )}
    >
      {children}
    </aside>
  );
};

export default AuthHighlight;
