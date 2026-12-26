import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";
import type { ReactNode } from "react";

interface AuthCardProps {
  formTitle: string;
  formDescription: string;
  formClassName?: string;
  gridClassName?: string;
  highlight: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export const AuthCard = ({
  formTitle,
  formDescription,
  highlight,
  footer,
  gridClassName,
  formClassName,
  children,
}: AuthCardProps) => {
  return (
    <section className="relative flex min-h-[calc(100dvh-var(--header-offset))] w-full items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <Card
        variant="outlined"
        className="w-full max-w-5xl overflow-hidden py-0"
      >
        <CardContent className={cn("grid p-0", gridClassName)}>
          <div className={cn("p-7 sm:p-9", formClassName)}>
            <div className="mb-8 space-y-2.5">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                {formTitle}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {formDescription}
              </p>
            </div>

            {children}
            {footer}
          </div>
          {highlight}
        </CardContent>
      </Card>
    </section>
  );
};

export default AuthCard;
