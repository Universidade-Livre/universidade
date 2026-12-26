import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/shared/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border border-transparent px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1.5 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default: "bg-secondary text-foreground border-border",
        secondary: "bg-muted text-muted-foreground",
        outline: "border-border bg-transparent text-foreground",
        success: "bg-ubl-green-surface text-ubl-green-text",
        info: "bg-ubl-blue-surface text-ubl-blue-text",
        warning: "bg-warning-surface text-warning",
        destructive: "bg-destructive-surface text-destructive",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-foreground text-muted-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

const statusDotColorVariants = cva("h-1.5 w-1.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-muted-foreground",
      success: "bg-ubl-green-text",
      info: "bg-ubl-blue-text",
      warning: "bg-warning",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
})

function StatusDot({
  className,
  tone = "neutral",
  children,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof statusDotColorVariants>) {
  return (
    <span
      data-slot="status-dot"
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-2 text-xs font-medium text-foreground/85 whitespace-nowrap",
        className
      )}
      {...props}
    >
      <span className={statusDotColorVariants({ tone })} aria-hidden="true" />
      {children}
    </span>
  )
}

export { Badge, badgeVariants, StatusDot }
