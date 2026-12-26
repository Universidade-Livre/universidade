import { Separator } from "@/shared/components/ui/separator";
import type { ReactNode } from "react";

interface DesignSectionProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}

export const DesignSection = ({
  id,
  title,
  description,
  children,
}: DesignSectionProps) => {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-32 space-y-6"
    >
      <div className="space-y-2">
        <h2
          id={`${id}-heading`}
          className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        >
          {title}
        </h2>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="space-y-6">{children}</div>
      <Separator className="mt-10 data-[orientation=horizontal]:h-px" />
    </section>
  );
};
