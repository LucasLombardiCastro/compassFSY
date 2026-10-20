import { NotebookText, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export function WarningNotebook({
  className,
  pulse = false,
}: {
  className?: string;
  pulse?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative inline-block shrink-0 text-amber-500",
        pulse && "animate-warning-pulse",
        className
      )}
      title="Aguardando planejamento"
    >
      <NotebookText className="h-full w-full" />
      <TriangleAlert className="absolute -right-[15%] -top-[18%] h-[60%] w-[60%] fill-amber-400 text-white" />
    </span>
  );
}
