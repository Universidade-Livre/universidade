import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/lib/utils"

const statValueVariants = cva(
  "mt-1.5 text-2xl font-bold tracking-tight tabular-nums",
  {
    variants: {
      tone: {
        default: "text-foreground",
        success: "text-ubl-green",
        info: "text-ubl-blue-text",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  }
)

interface StatCardProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof statValueVariants> {
  label: string
  value: React.ReactNode
  hint?: string
}

function StatCard({
  className,
  label,
  value,
  hint,
  tone,
  ...props
}: StatCardProps) {
  return (
    <div
      data-slot="stat-card"
      className={cn("rounded-xl bg-card p-4", className)}
      {...props}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={statValueVariants({ tone })}>{value}</p>
      {hint ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

export { StatCard }
