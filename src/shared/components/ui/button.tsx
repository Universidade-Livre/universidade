import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/shared/lib/utils"

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "border border-border-strong bg-accent text-foreground shadow-[inset_0_1px_0_oklch(1_0_0/10%)] hover:border-foreground/25 hover:bg-foreground/15",
        brand:
          "bg-ubl-green font-semibold text-background shadow-[inset_0_1px_0_oklch(1_0_0/22%)] hover:bg-ubl-green/90",
        "brand-blue":
          "bg-ubl-blue font-semibold text-foreground shadow-[inset_0_1px_0_oklch(1_0_0/16%)] hover:bg-ubl-blue/90",
        "success-subtle":
          "border border-ubl-green/45 bg-ubl-green/15 font-semibold text-ubl-green hover:bg-ubl-green/25",
        destructive:
          "border border-destructive/30 bg-destructive/15 text-destructive hover:bg-destructive/25 focus-visible:ring-destructive/25",
        outline:
          "border border-border bg-transparent text-foreground hover:border-border-strong hover:bg-secondary",
        secondary:
          "bg-secondary text-foreground/90 hover:bg-accent hover:text-foreground",
        ghost:
          "text-foreground/85 hover:bg-secondary hover:text-foreground",
        link: "text-ubl-blue-text underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
