import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { JsonLd } from "@/components/shared/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  publicPrimaryButtonClass,
  PublicShell,
} from "@/features/marketing/components/public-shell";
import {
  AUDIENCE,
  DEMO_AGENDA,
  FAQ_ITEMS,
  FEATURES,
  HOW_IT_WORKS,
} from "@/features/marketing/content";
import {
  eventSchema,
  faqSchema,
  jsonLdGraph,
  organizationSchema,
  webApplicationSchema,
  websiteSchema,
} from "@/lib/seo";
import { cn } from "@/lib/utils";

const TONE_CLASSES: Record<string, string> = {
  orange: "bg-brand-orange",
  cyan: "bg-brand-cyanStrong",
  green: "bg-brand-green",
  magenta: "bg-brand-magenta",
  ink: "bg-brand-ink",
};

export function LandingPage() {
  return (
    <PublicShell>
      <JsonLd
        data={jsonLdGraph(
          organizationSchema(),
          websiteSchema(),
          webApplicationSchema(),
          eventSchema(),
          faqSchema(FAQ_ITEMS)
        )}
      />

      <Hero />
      <Features />
      <Audience />
      <HowItWorks />
      <Faq />
      <CallToAction />
    </PublicShell>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-yellow/35 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-brand-cyan/20 blur-3xl"
      />

      <div className="container relative grid gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
        <div className="animate-fade-up">
          <span className="border-brand-yellow-deep/30 inline-flex items-center gap-2 rounded-full border bg-brand-yellow/20 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-ink">
            <Sparkles className="h-3.5 w-3.5" />
            FSY Campinas 2027 · 5 a 10 de fevereiro
          </span>

          <h1 className="mt-5 text-balance font-display text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            FSY Campinas 2027: planeje cada dia do evento
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            O Compass FSY reúne a agenda, o planejamento das atividades e o
            progresso de cada companhia em um só lugar. Feito para consultores,
            coordenadores e liderança que querem chegar ao evento com tudo
            alinhado.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/login" className={publicPrimaryButtonClass()}>
              Entrar no sistema
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Ver demonstração
            </Link>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Acesso restrito à equipe do evento. Visitantes podem explorar no
            modo somente leitura.
          </p>

          <dl className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-border/60 pt-6">
            {[
              { value: "6", label: "companhias" },
              { value: "90+", label: "atividades" },
              { value: "5", label: "dias de evento" },
            ].map((item) => (
              <div key={item.label}>
                <dt className="sr-only">{item.label}</dt>
                <dd>
                  <span className="block font-display text-2xl font-extrabold tracking-tight">
                    {item.value}
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-muted-foreground">
                    {item.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <AgendaPreview />
      </div>
    </section>
  );
}

function AgendaPreview() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute -inset-4 rounded-3xl bg-brand-yellow/20 blur-2xl"
      />
      <Card className="relative overflow-hidden border-border/70">
        <div className="flex items-center justify-between border-b border-border/60 bg-muted/50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CalendarDays className="h-4 w-4 text-brand-cyanStrong" />
            Dia 1 · 5 de fevereiro
          </div>
          <span className="rounded-full bg-brand-green/15 px-2.5 py-1 text-xs font-bold text-brand-green">
            Agenda
          </span>
        </div>

        <div className="space-y-2.5 p-4">
          {DEMO_AGENDA.map((item) => (
            <div
              key={`${item.time}-${item.title}`}
              className="flex items-center gap-3 rounded-xl border border-border/50 bg-background/70 p-3"
            >
              <span
                aria-hidden
                className={cn(
                  "h-10 w-1 shrink-0 rounded-full",
                  TONE_CLASSES[item.tone] ?? "bg-brand-cyanStrong"
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.detail}</p>
              </div>
              <span className="text-xs font-bold tabular-nums">
                {item.time}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-4 py-3 text-sm">
          <span className="text-muted-foreground">Progresso da companhia</span>
          <span className="font-display text-lg font-extrabold text-brand-green">
            78%
          </span>
        </div>
      </Card>
      <p className="relative mt-3 text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
        Prévia com dados de demonstração
      </p>
    </div>
  );
}

function Features() {
  return (
    <section id="recursos" className="border-b border-border/60 py-16">
      <div className="container">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-cyanStrong">
            Recursos
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Menos planilhas, mais clareza para a equipe
          </h2>
          <p className="mt-4 text-muted-foreground">
            Cada recurso existe para resolver um problema real de quem organiza
            o FSY: informação espalhada, plano desatualizado e pouca
            visibilidade do que já foi concluído.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description, accent }) => (
            <Card key={title} className="h-full p-5">
              <span
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-2xl",
                  accent
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Audience() {
  return (
    <section className="border-b border-border/60 py-16">
      <div className="container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-magenta">
            Para quem
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Cada pessoa vê o que precisa
          </h2>
          <p className="mt-4 text-muted-foreground">
            O acesso é individual. Consultores cuidam da própria companhia;
            liderança enxerga o evento inteiro, sem cruzar dados manualmente.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {AUDIENCE.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border/60 bg-card p-5"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <h3 className="font-display text-sm font-bold">{item.title}</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="py-16">
      <div className="container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
              Como funciona
            </p>
            <h2 className="mt-2 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Do primeiro plano ao PDF do evento
            </h2>
          </div>
          <Link
            href="/planejamento-fsy"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-cyanStrong hover:underline"
          >
            Ler o guia de planejamento
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-border/60 bg-card p-6"
            >
              <span className="text-brand-yellow-deep font-display text-3xl font-black">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-lg font-bold">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="border-t border-border/60 py-16">
      <div className="container max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-cyanStrong">
          Dúvidas
        </p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Perguntas frequentes
        </h2>

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-border/60 bg-card px-5 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm font-bold">
                {item.question}
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="py-16">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl bg-brand-yellow px-6 py-12 text-brand-ink sm:px-12">
          <div
            aria-hidden
            className="dot-grid absolute inset-0 opacity-20 mix-blend-multiply"
          />
          <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-ink/70">
                <ShieldCheck className="h-4 w-4" />
                Comece pelo modo visitante
              </p>
              <h2 className="mt-2 text-balance font-display text-3xl font-black tracking-tight sm:text-4xl">
                Conheça o Compass FSY sem cadastro
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-ink/75 sm:text-base">
                Explore a agenda, o painel e o planejamento com dados fictícios.
                Nada é salvo no banco de dados.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className={publicPrimaryButtonClass()}>
                Entrar
              </Link>
              <Link
                href="/demo"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "border-brand-ink/20 bg-white/60 hover:bg-white/80",
                })}
              >
                Ver demonstração
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
