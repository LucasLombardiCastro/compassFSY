import {
  ArrowRight,
  CalendarDays,
  Check,
  LayoutDashboard,
  ShieldCheck,
  Users2,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/shared/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  publicPrimaryButtonClass,
  PublicShell,
} from "@/features/marketing/components/public-shell";
import {
  DEMO_AGENDA,
  DEMO_COMPANIES,
  DEMO_STATS,
} from "@/features/marketing/content";
import {
  breadcrumbSchema,
  jsonLdGraph,
  organizationSchema,
  pageMetadata,
  webApplicationSchema,
} from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Demonstração do planejador FSY",
  description:
    "Veja por dentro o Compass FSY: agenda, planejamento por companhia e painel de progresso do FSY Campinas 2027. Demonstração pública com dados fictícios.",
  path: "/demo",
});

const TONE_CLASSES: Record<string, string> = {
  orange: "bg-brand-orange",
  cyan: "bg-brand-cyanStrong",
  green: "bg-brand-green",
  magenta: "bg-brand-magenta",
  ink: "bg-brand-ink",
};

export default function DemoPage() {
  return (
    <PublicShell>
      <JsonLd
        data={jsonLdGraph(
          organizationSchema(),
          webApplicationSchema(),
          breadcrumbSchema([
            { name: "Início", path: "/" },
            { name: "Demonstração", path: "/demo" },
          ])
        )}
      />

      <section className="border-b border-border/60 py-14 sm:py-16">
        <div className="container max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-cyanStrong/25 bg-brand-cyan/15 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-cyanStrong">
            <ShieldCheck className="h-3.5 w-3.5" />
            Demonstração pública
          </span>
          <h1 className="mt-4 text-balance font-display text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            Veja o Compass FSY por dentro
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Uma prévia da agenda, do planejamento por companhia e do painel de
            progresso do FSY Campinas 2027. Todos os dados desta página são
            fictícios e servem apenas para demonstrar o produto.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/login" className={publicPrimaryButtonClass()}>
              Abrir o modo visitante
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/planejamento-fsy"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Ler o guia de planejamento
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DEMO_STATS.map((stat) => (
              <Card key={stat.label} className="p-5">
                <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-3xl font-black tracking-tight">
                  {stat.value}
                </dd>
              </Card>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-y border-border/60 bg-muted/30 py-14">
        <div className="container grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-brand-cyanStrong" />
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Agenda do primeiro dia
              </h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Atividades, horários e o tipo de planejamento de cada momento.
            </p>

            <Card className="mt-6 overflow-hidden">
              <div className="flex items-center justify-between border-b border-border/60 bg-card px-4 py-3 text-sm">
                <span className="font-semibold">5 de fevereiro de 2027</span>
                <span className="rounded-full bg-brand-green/15 px-2.5 py-1 text-xs font-bold text-brand-green">
                  Dia 1
                </span>
              </div>
              <div className="divide-y divide-border/50">
                {DEMO_AGENDA.map((item) => (
                  <div
                    key={`${item.time}-${item.title}`}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "h-9 w-1 shrink-0 rounded-full",
                        TONE_CLASSES[item.tone] ?? "bg-brand-cyanStrong"
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                    <span className="text-xs font-bold tabular-nums">
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5 text-brand-magenta" />
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Progresso das companhias
              </h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              A liderança acompanha quem já concluiu o planejamento.
            </p>

            <Card className="mt-6 space-y-5 p-5">
              {DEMO_COMPANIES.map((company) => (
                <div key={company.name}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold">{company.name}</span>
                    <span className="font-display font-extrabold tabular-nums text-brand-green">
                      {company.progress}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand-green"
                      style={{ width: `${company.progress}%` }}
                    />
                  </div>
                </div>
              ))}
              <p className="border-t border-border/60 pt-4 text-xs leading-relaxed text-muted-foreground">
                Valores de exemplo. No sistema real, o painel é recalculado a
                cada atualização feita pela equipe.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container">
          <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            O que você pode explorar no modo visitante
          </h2>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {[
              {
                icon: CalendarDays,
                title: "Agenda completa",
                text: "Navegue pelos cinco dias do evento e veja o que cada atividade exige.",
              },
              {
                icon: Users2,
                title: "Planos por companhia",
                text: "Abra o planejamento de cada companhia e compare o que já foi concluído.",
              },
              {
                icon: LayoutDashboard,
                title: "Painel de liderança",
                text: "Acompanhe o progresso geral e entenda como a coordenação toma decisões.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title} className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-cyan/15 text-brand-cyanStrong">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </Card>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start gap-3 rounded-2xl border border-border/60 bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-sm font-bold">
                  Nada é salvo no banco de dados
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  O modo visitante é somente leitura. Você pode clicar à vontade
                  sem alterar o planejamento real.
                </p>
              </div>
            </div>
            <Link href="/login" className={publicPrimaryButtonClass()}>
              Entrar no modo visitante
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
