"use client";

import { THEME_INIT_SCRIPT } from "@/lib/constants";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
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
            className="rounded-full bg-brand-ink px-5 py-2.5 text-sm font-semibold text-white dark:bg-primary dark:text-primary-foreground"
          >
            Tentar novamente
          </button>
        </div>
      </body>
    </html>
  );
}
