import {
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardList,
  LayoutDashboard,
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
import { PLANNING_CHECKLIST, ROLE_GUIDE } from "@/features/marketing/content";
import {
  breadcrumbSchema,
  jsonLdGraph,
  organizationSchema,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Planejamento FSY: guia para consultores",
  description:
    "Guia prático para planejar as atividades do FSY Campinas 2027: o que fazer antes, durante e depois do evento, por papel da equipe, com checklist e dicas.",
  path: "/planejamento-fsy",
});

export default function PlanningGuidePage() {
  return (
    <PublicShell>
      <JsonLd
        data={jsonLdGraph(
          organizationSchema(),
          breadcrumbSchema([
            { name: "Início", path: "/" },
            { name: "Planejamento FSY", path: "/planejamento-fsy" },
          ])
        )}
      />

      <section className="border-b border-border/60 py-14 sm:py-16">
        <div className="container max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-cyanStrong">
            Guia prático
          </p>
          <h1 className="mt-3 text-balance font-display text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            Planejamento das atividades do FSY
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Um roteiro para consultores, assistentes de coordenação,
            coordenadores e casal diretor chegarem ao FSY Campinas 2027 com o
            plano de cada atividade claro — e sem depender de planilhas
            espalhadas.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/demo" className={publicPrimaryButtonClass()}>
              Ver a ferramenta
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Entrar no sistema
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container max-w-4xl">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: CalendarDays,
                title: "Antes",
                text: "Alinhe a agenda, os responsáveis e os materiais.",
              },
              {
                icon: ClipboardList,
                title: "Durante",
                text: "Consulte o plano, registre o que foi concluído e ajuste.",
              },
              {
                icon: LayoutDashboard,
                title: "Depois",
                text: "Feche pendências, registre aprendizados e guarde o PDF.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title} className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-cyan/15 text-brand-cyanStrong">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-base font-bold">
                  {title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </Card>
            ))}
          </div>

          <div className="mt-12 space-y-6">
            {PLANNING_CHECKLIST.map((phase, index) => (
              <section
                key={phase.phase}
                className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-yellow/35 font-display text-sm font-black text-brand-ink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-extrabold tracking-tight">
                      {phase.phase}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {phase.description}
                    </p>
                  </div>
                </div>

                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {phase.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                        <Check className="h-3 w-3" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-muted/30 py-14">
        <div className="container max-w-4xl">
          <div className="flex items-center gap-2">
            <Users2 className="h-5 w-5 text-brand-magenta" />
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Quem faz o quê
            </h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            O planejamento funciona melhor quando cada papel sabe exatamente
            onde atuar. Esta é a divisão usada no Compass FSY.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {ROLE_GUIDE.map((item) => (
              <Card key={item.role} className="p-5">
                <h3 className="font-display text-sm font-bold">{item.role}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.responsibility}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container max-w-4xl">
          <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Como o Compass FSY ajuda
          </h2>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              A agenda do evento já vem organizada por dia, horário e público.
              Cada atividade indica se exige um plano conjunto da companhia, um
              plano separado por consultor ou apenas acompanhamento na agenda.
            </p>
            <p>
              Em vez de procurar informações em vários lugares, a equipe abre a
              atividade e encontra o que precisa: quem participa, o que deve ser
              preparado e o que já foi concluído. A liderança vê o progresso
              consolidado e consegue agir antes do evento começar.
            </p>
            <p>
              No fim, a exportação em PDF vira o documento de consulta rápida
              para os dias do FSY — útil quando a internet não estiver
              disponível.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-sm font-bold">
                Quer ver o planejamento funcionando?
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                A demonstração pública usa dados fictícios e não exige cadastro.
              </p>
            </div>
            <Link href="/demo" className={publicPrimaryButtonClass()}>
              Abrir demonstração
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
