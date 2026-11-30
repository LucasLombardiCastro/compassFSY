import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";

import { JsonLd } from "@/components/shared/json-ld";
import { PublicShell } from "@/features/marketing/components/public-shell";
import { SectionLabel } from "@/features/marketing/components/section-label";
import {
  AUTHOR,
  breadcrumbSchema,
  DISCLAIMER,
  GITHUB_URL,
  jsonLdGraph,
  organizationSchema,
  pageMetadata,
  SITE_NAME,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sobre",
  description:
    "Conheça o Compass FSY, ferramenta independente de planejamento para o FSY Campinas 2027.",
  path: "/sobre",
});

export default function AboutPage() {
  return (
    <PublicShell>
      <JsonLd
        data={jsonLdGraph(
          organizationSchema(),
          breadcrumbSchema([
            { name: "Início", path: "/" },
            { name: "Sobre", path: "/sobre" },
          ])
        )}
      />

      <section className="border-b border-border/70">
        <div className="container max-w-4xl py-14 sm:py-20">
          <SectionLabel>Sobre</SectionLabel>
          <h1 className="mt-6 max-w-3xl text-balance font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
            Uma ferramenta feita para o FSY Campinas.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            O {SITE_NAME} organiza a agenda, o planejamento e o progresso das
            companhias do FSY Campinas 2027. É um projeto independente, feito
            por quem participa do evento.
          </p>
        </div>
      </section>

      <section className="border-b border-border/70 py-14 sm:py-16">
        <div className="container grid max-w-4xl gap-6 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">
            Por que existe
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              O FSY reúne centenas de jovens e mais de cem voluntários. Cada
              companhia precisa saber o que acontece, quem conduz cada momento e
              o que já está pronto.
            </p>
            <p>
              Quando essa informação fica em planilhas separadas, a liderança
              gasta o tempo consolidando dados em vez de apoiar as pessoas. O
              Compass FSY coloca tudo no mesmo lugar: consultores veem a própria
              companhia; coordenadores acompanham o evento inteiro.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-border/70 py-14 sm:py-16">
        <div className="container grid max-w-4xl gap-6 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">
            Independência
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>{DISCLAIMER}</p>
            <p>
              O evento é oficial; esta ferramenta é um projeto independente
              criado para apoiar a equipe. Informações oficiais, inscrições e
              orientações devem ser confirmadas nos canais oficiais do FSY.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="container grid max-w-4xl gap-6 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">
            Quem fez
          </h2>
          <div>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Desenvolvido por{" "}
              <a
                href={AUTHOR.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand-yellow-deep font-semibold text-foreground underline decoration-brand-yellow decoration-2 underline-offset-4 transition-colors"
              >
                {AUTHOR.name}
              </a>
              , com foco em resolver o planejamento de verdade e manter o código
              aberto para consulta.
            </p>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:decoration-brand-yellow-deep mt-5 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline decoration-brand-yellow decoration-2 underline-offset-4 transition-colors"
            >
              Ver o projeto no GitHub
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
