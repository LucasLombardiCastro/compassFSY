"use client";

import { ArrowRight, Building2, Eye, X } from "lucide-react";
import Link from "next/link";

import { FsyLogo } from "@/components/shared/brand-logos";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { loginAsGuest } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

interface EntryDialogProps {
  label?: string;
  size?: "lg" | "sm";
}

const HERO_TRIGGER =
  "brand-cta inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-ink px-7 text-sm font-semibold text-white shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const NAV_TRIGGER =
  "inline-flex h-8 items-center justify-center rounded-full bg-brand-ink px-3.5 text-xs font-semibold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-white hover:text-brand-ink hover:shadow-pop active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2 focus-visible:ring-offset-brand-yellow sm:px-4";

export function EntryDialog({
  label = "Entrar",
  size = "sm",
}: EntryDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn(size === "lg" ? HERO_TRIGGER : NAV_TRIGGER)}
        >
          {label}
          {size === "lg" && <ArrowRight className="cta-arrow h-4 w-4" />}
        </button>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="shadow-pop max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl gap-0 overflow-y-auto rounded-3xl border-0 bg-paper p-0"
      >
        <div className="relative overflow-hidden rounded-t-3xl bg-brand-yellow px-5 pb-6 pt-5 text-brand-ink sm:px-6">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/40 blur-2xl"
          />

          <div className="relative flex items-start justify-between gap-4">
            <span className="shadow-soft flex h-10 w-10 items-center justify-center rounded-full bg-brand-ink">
              <FsyLogo className="w-5" />
            </span>
            <DialogClose className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-ink/20 bg-white/30 text-brand-ink transition-colors hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink">
              <X className="h-4 w-4" />
              <span className="sr-only">Fechar</span>
            </DialogClose>
          </div>

          <p className="relative mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-ink/60">
            Compass FSY · Campinas 2027
          </p>
          <DialogTitle className="relative mt-2 font-display text-3xl font-black tracking-tight">
            Como você quer entrar?
          </DialogTitle>
          <DialogDescription className="relative mt-2 max-w-md text-sm leading-relaxed text-brand-ink/70">
            Escolha o seu acesso. Consultores entram com a senha da companhia;
            visitantes exploram o sistema em modo somente leitura.
          </DialogDescription>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2">
          <DialogClose asChild>
            <Link
              href="/login"
              className="shadow-soft hover:border-brand-yellow-deep/40 hover:shadow-pop group flex h-full flex-col rounded-2xl border border-border/70 bg-card p-4 text-left transition-all hover:-translate-y-0.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-cyan/20 text-brand-cyanStrong">
                <Building2 className="h-5 w-5" />
              </span>
              <span className="mt-4 font-display text-base font-bold">
                Sou consultor
              </span>
              <span className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Entrar com a senha da minha companhia.
              </span>
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-cyanStrong">
                Entrar
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </DialogClose>

          <form action={loginAsGuest} className="h-full">
            <button
              type="submit"
              className="shadow-soft hover:shadow-pop group flex h-full w-full flex-col rounded-2xl border border-brand-ink/10 bg-brand-ink p-4 text-left text-white transition-all hover:-translate-y-0.5 hover:bg-brand-ink/95"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-yellow text-brand-ink">
                <Eye className="h-5 w-5" />
              </span>
              <span className="mt-4 font-display text-base font-bold">
                Modo visitante
              </span>
              <span className="mt-1 text-xs leading-relaxed text-white/60">
                Explorar com dados fictícios, sem salvar nada.
              </span>
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-yellow">
                Entrar como visitante
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          </form>
        </div>

        <p className="border-t border-border/70 px-5 pb-5 pt-3 text-center text-[10px] leading-relaxed text-muted-foreground">
          O modo visitante é somente leitura. Nada é salvo no banco de dados.
        </p>
      </DialogContent>
    </Dialog>
  );
}
