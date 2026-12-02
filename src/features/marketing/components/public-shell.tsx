import { ArrowUp, ArrowUpRight, Github, Linkedin } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { BrandVideo } from "@/features/marketing/components/brand-video";
import { SectionLabel } from "@/features/marketing/components/section-label";
import { SiteHeader } from "@/features/marketing/components/site-header";
import { PUBLIC_NAV } from "@/features/marketing/content";
import {
  AUTHOR,
  DISCLAIMER,
  GITHUB_URL,
  LINKEDIN_URL,
  SITE_NAME,
} from "@/lib/seo";

interface PublicShellProps {
  children: ReactNode;
}

const footerMarqueeItems = Array.from(
  { length: 5 },
  () => "Compass FSY · Campinas 2027"
);

export function PublicShell({ children }: PublicShellProps) {
  return (
    <div id="topo" className="theme-light min-h-dvh bg-paper text-foreground">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Pular para o conteúdo
      </a>

      <SiteHeader />

      <main id="conteudo">{children}</main>

      <footer className="bg-brand-ink text-white">
        <div
          aria-hidden
          className="marquee overflow-hidden border-y border-brand-ink/10 bg-brand-yellow py-3 text-brand-ink"
        >
          <div className="marquee-fade">
            <div className="animate-marquee flex w-max">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center">
                  {footerMarqueeItems.map((item, index) => (
                    <span
                      key={`${copy}-${index}`}
                      className="flex items-center gap-6 px-6 font-display text-[11px] font-black uppercase tracking-[0.24em]"
                    >
                      {item}
                      <span className="h-1 w-1 shrink-0 rounded-full bg-brand-ink/50" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="container">
          <div className="grid gap-8 py-8 sm:py-10 lg:grid-cols-[1fr_auto] lg:items-start">
            <div className="min-w-0">
              <SectionLabel tone="dark">FSY Campinas 2027</SectionLabel>

              <div className="mt-3 flex items-center gap-3">
                <p className="font-display text-4xl font-black tracking-tight sm:text-5xl">
                  Compass FSY<span className="text-brand-yellow">.</span>
                </p>
                <div className="relative isolate aspect-square w-12 shrink-0 overflow-hidden rounded-full border border-brand-yellow/30 bg-brand-ink sm:w-14">
                  <BrandVideo
                    src="/images/brand/fsy.webm"
                    poster="/images/brand/fsy-poster.jpg"
                  />
                </div>
              </div>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/60">
                Agenda, planos e progresso em um só lugar.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                <span className="text-white/50">Feito por</span>
                <a
                  href={AUTHOR.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="animated-underline group inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-brand-yellow"
                >
                  {AUTHOR.name}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                <span className="flex items-center gap-2">
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`LinkedIn de ${AUTHOR.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/60 transition-all hover:border-brand-yellow hover:bg-brand-yellow hover:text-brand-ink"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`GitHub de ${AUTHOR.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/60 transition-all hover:border-brand-yellow hover:bg-brand-yellow hover:text-brand-ink"
                  >
                    <Github className="h-3.5 w-3.5" />
                  </a>
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:items-end">
              <nav
                aria-label="Navegação do rodapé"
                className="flex flex-wrap gap-x-4 gap-y-1.5 lg:justify-end"
              >
                <Link
                  href="/"
                  className="text-sm text-white/60 transition-colors hover:text-white"
                >
                  Início
                </Link>
                {PUBLIC_NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-sm text-white/60 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/privacidade"
                  className="text-sm text-white/60 transition-colors hover:text-white"
                >
                  Privacidade
                </Link>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-brand-yellow transition-colors hover:text-white"
                >
                  Entrar
                </Link>
              </nav>

              <Link
                href="#topo"
                className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-brand-yellow"
              >
                Voltar ao topo
                <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/10 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-3xl text-[10px] leading-relaxed text-white/40">
              {DISCLAIMER}
            </p>
            <p className="shrink-0 text-[10px] text-white/30">
              © {new Date().getFullYear()} {SITE_NAME}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
