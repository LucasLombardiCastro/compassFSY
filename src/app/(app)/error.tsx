"use client";

import { Button } from "@/components/ui/button";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="font-display text-2xl font-bold tracking-tight">
        Algo deu errado
      </h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Não foi possível carregar esta página. Tente novamente.
      </p>
      <Button onClick={reset} className="rounded-full">
        Tentar novamente
      </Button>
    </div>
  );
}
