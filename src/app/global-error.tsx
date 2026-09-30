"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Algo deu errado
          </h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            Ocorreu um erro inesperado. Tente recarregar a página.
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-brand-ink px-5 py-2.5 text-sm font-semibold text-white"
          >
            Tentar novamente
          </button>
        </div>
      </body>
    </html>
  );
}
