import { cn } from "@/shared/lib/utils";
import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

interface HomeSectionProps {
  title: string;
  description: string;
  imageSrc: string | StaticImageData;
  imageAlt: string;
  imageReverse?: boolean;
  children?: ReactNode;
  className?: string;
}

export const HomeSection = ({
  title,
  description,
  imageSrc,
  imageAlt,
  imageReverse = false,
  children,
  className,
}: HomeSectionProps) => {
  return (
    <section
      className={cn(
        "border-t border-border-subtle px-4 py-8 sm:px-6 sm:py-12",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 md:grid-cols-2 lg:gap-16",
          imageReverse ? "md:[&>div:first-child]:order-2" : "",
        )}
      >
        <div className="space-y-4">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          <p className="max-w-prose text-base sm:text-lg leading-relaxed text-muted-foreground">
            {description}
          </p>
          {children}
        </div>
        <div className="order-first flex items-center justify-center md:order-0">
          <Image
            src={imageSrc}
            alt={imageAlt}
            className="h-auto w-full max-w-44 object-contain sm:max-w-xs md:max-w-sm"
          />
        </div>
      </div>
    </section>
  );
};
