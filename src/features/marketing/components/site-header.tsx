"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { FsyLogo } from "@/components/shared/brand-logos";
import { EntryDialog } from "@/features/marketing/components/entry-dialog";
import { PUBLIC_NAV } from "@/features/marketing/content";
import { SITE_NAME } from "@/lib/seo";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b py-3 transition-all duration-300",
        scrolled
          ? "border-brand-yellow-deep/30 shadow-soft bg-brand-yellow"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="container">
        <div
          className={cn(
            "flex h-14 items-center justify-between gap-2 text-brand-ink transition-all duration-300",
            scrolled
              ? "rounded-none border-0 bg-transparent px-0 shadow-none"
              : "border-brand-yellow-deep/30 shadow-pop rounded-full border bg-brand-yellow px-2.5 sm:px-3"
          )}
        >
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-2.5"
            aria-label={`${SITE_NAME} — página inicial`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-ink ring-1 ring-brand-ink/10 transition-transform duration-300 group-hover:rotate-6">
              <FsyLogo className="w-4" />
            </span>
            <span className="hidden font-display text-sm font-extrabold tracking-tight sm:inline">
              {SITE_NAME}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-ink/60 md:inline">
              Campinas · 2027
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <nav aria-label="Navegação principal" className="flex items-center">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex h-8 items-center justify-center rounded-full border border-brand-ink/20 px-3 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-ink/30 hover:bg-white/30 sm:px-4 sm:text-sm"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <EntryDialog label="Entrar" size="sm" />
          </div>
        </div>
      </div>
    </header>
  );
}
