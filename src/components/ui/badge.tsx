import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow",
        outline: "text-foreground",
        soft: "rounded-full border-transparent text-[11px]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  /** When set, renders the tinted "soft" style using this hex color. */
  color?: string;
}

function Badge({ className, variant, color, style, ...props }: BadgeProps) {
  const isSoft = Boolean(color);

  return (
    <div
      className={cn(
        badgeVariants({ variant: isSoft ? "soft" : variant }),
        className
      )}
      style={color ? { backgroundColor: `${color}1A`, color, ...style } : style}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
