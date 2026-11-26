import { Github } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { FsyLogo } from "@/components/shared/brand-logos";
import { PUBLIC_NAV } from "@/features/marketing/content";
import { DISCLAIMER, GITHUB_URL, SITE_NAME } from "@/lib/seo";
import { cn } from "@/lib/utils";

interface PublicShellProps {
  children: ReactNode;
}

/**
 * The marketing pages force the light theme, but `html.dark` is still an
 * ancestor. These explicit classes keep primary CTAs dark-ink (matching the
 * login screen) instead of inheriting the app's dark-mode button styles.
 */
export function publicPrimaryButtonClass(size: "lg" | "sm" = "lg") {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold shadow-soft transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]",
    size === "lg" ? "h-11 px-7 text-sm" : "h-8 px-3.5 text-xs",
    "bg-brand-ink text-white hover:bg-brand-ink/90"
  );
}

export function PublicShell({ children }: PublicShellProps) {
  return (
    <div className="theme-light min-h-dvh bg-background text-foreground">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-3">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label={`${SITE_NAME} — página inicial`}
          >
            <span className="shadow-pop flex h-10 w-10 items-center justify-center rounded-xl bg-white">
              <FsyLogo className="w-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-base font-extrabold tracking-tight">
                {SITE_NAME}
              </span>
              <span className="block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Campinas 2027
              </span>
            </span>
          </Link>

          <nav
            aria-label="Navegação principal"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 md:order-2 md:w-auto md:pb-0"
          >
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="order-2 md:order-3">
            <Link
              href="/login"
              className={cn(publicPrimaryButtonClass("sm"), "px-4")}
            >
              Entrar
            </Link>
          </div>
        </div>
      </header>

      <main id="conteudo">{children}</main>

      <footer className="mt-16 border-t border-border/60 bg-card/60">
        <div className="container grid gap-10 py-12 md:grid-cols-[1.25fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="shadow-soft flex h-9 w-9 items-center justify-center rounded-xl bg-white">
                <FsyLogo className="w-4" />
              </span>
              <div className="leading-tight">
                <p className="font-display text-sm font-extrabold">
                  {SITE_NAME}
                </p>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Campinas 2027
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Planejamento de atividades para o FSY Campinas 2027: agenda,
              planos por companhia e acompanhamento do progresso em um só lugar.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Navegar
              </p>
              <ul className="mt-3 space-y-2">
                {PUBLIC_NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Projeto
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link
                    href="/login"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Entrar no sistema
                  </Link>
                </li>
                <li>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-border/60">
          <div className="container flex flex-col gap-2 py-6 text-xs leading-relaxed text-muted-foreground md:flex-row md:items-center md:justify-between">
            <p className="max-w-3xl">{DISCLAIMER}</p>
            <p className="shrink-0 font-medium">{SITE_NAME} · Campinas 2027</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
