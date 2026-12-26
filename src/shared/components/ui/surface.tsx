import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/shared/lib/utils"

const surfaceVariants = cva("text-foreground transition-colors", {
  variants: {
    elevation: {
      canvas: "bg-background",
      sidebar: "bg-sidebar",
      card: "bg-card",
      muted: "bg-muted",
      secondary: "bg-secondary",
    },
    border: {
      none: "border-0",
      subtle: "border border-border-subtle",
      default: "border border-border",
      strong: "border border-border-strong",
      dashed: "border border-dashed border-border-strong",
    },
    radius: {
      none: "rounded-none",
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
    },
    padding: {
      none: "p-0",
      sm: "p-3.5",
      md: "p-5",
      lg: "p-6 sm:p-8",
    },
    interactive: {
      true: "hover:bg-muted",
      false: "",
    },
  },
  compoundVariants: [
    {
      interactive: true,
      border: ["subtle", "default", "dashed"],
      className: "hover:border-border-strong",
    },
  ],
  defaultVariants: {
    elevation: "card",
    border: "subtle",
    radius: "xl",
    padding: "md",
    interactive: false,
  },
})

type SurfaceProps = React.ComponentProps<"div"> &
  VariantProps<typeof surfaceVariants> & {
    asChild?: boolean
  }

function Surface({
  className,
  elevation,
  border,
  radius,
  padding,
  interactive,
  asChild = false,
  ...props
}: SurfaceProps) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="surface"
      className={cn(
        surfaceVariants({ elevation, border, radius, padding, interactive }),
        className
      )}
      {...props}
    />
  )
}

export { Surface, surfaceVariants }
