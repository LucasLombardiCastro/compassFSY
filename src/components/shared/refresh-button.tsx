"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RefreshButtonProps {
  className?: string;
  label?: string;
}

/**
 * Re-fetches the current route's server data. Used on the planning modals so
 * people editing from different devices (same account) can pull in each
 * other's latest text without a full page reload.
 */
export function RefreshButton({
  className,
  label = "Atualizar dados",
}: RefreshButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      disabled={pending}
      aria-label={label}
      title={label}
      onClick={() => startTransition(() => router.refresh())}
      className={cn(
        "h-9 w-9 shrink-0 rounded-full text-muted-foreground",
        className
      )}
    >
      <RefreshCw className={cn("h-4 w-4", pending && "animate-spin")} />
    </Button>
  );
}
