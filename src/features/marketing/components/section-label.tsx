import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionLabelProps {
  children: ReactNode;
  tone?: "light" | "dark";
}

/** Small uppercase label with a short brand rule. */
export function SectionLabel({ children, tone = "light" }: SectionLabelProps) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em]",
        tone === "dark" ? "text-white/60" : "text-muted-foreground"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "h-px w-8",
          tone === "dark" ? "bg-brand-yellow" : "bg-brand-yellow-deep"
        )}
      />
      {children}
    </p>
  );
}
