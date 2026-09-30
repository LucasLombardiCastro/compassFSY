import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SoftBadge({
  color,
  children,
  className,
}: {
  color: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        className
      )}
      style={{ backgroundColor: `${color}1A`, color }}
    >
      {children}
    </span>
  );
}
