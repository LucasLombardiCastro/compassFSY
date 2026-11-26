import { ArrowRight, Code2, Database, Github, ShieldCheck } from "lucide-react";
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
    "Conheça o Compass FSY, ferramenta independente de planejamento para o FSY Campinas 2027, e a tecnologia usada para construí-la.",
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

      <section className="border-b border-border/60 py-14 sm:py-16">
        <div className="container max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-magenta">
            Sobre
          </p>
          <h1 className="mt-3 text-balance font-display text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            Um planejamento mais simples para o FSY Campinas 2027
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            O {SITE_NAME} nasceu para resolver um problema concreto: organizar
            as atividades de um evento grande, com muitas companhias e uma
            equipe voluntária, sem perder informação pelo caminho.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="container grid max-w-4xl gap-10 md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
              Por que ele existe
            </h2>
            <p>
              O FSY reúne centenas de jovens e mais de cem voluntários. Cada
              companhia precisa saber o que vai acontecer, quem conduz cada
              momento e o que já está pronto. Quando isso fica em planilhas
              separadas, a liderança gasta tempo consolidando dados em vez de
              apoiar as pessoas.
            </p>
            <p>
              O Compass FSY coloca a agenda, o planejamento e o progresso no
              mesmo lugar. Consultores veem apenas a própria companhia;
              coordenadores acompanham o evento inteiro. O modo visitante
              permite que qualquer pessoa conheça o produto com dados fictícios,
              sem risco de alterar o planejamento real.
            </p>
            <p>
              O projeto também funciona como peça de portfólio: foi construído
              do zero, com foco em segurança, acessibilidade e uso real durante
              o evento.
            </p>
          </div>

          <Card className="h-fit p-6">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-brand-cyanStrong" />
              <h2 className="font-display text-base font-bold">
                Como foi construído
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                "Next.js 15, React 19 e TypeScript",
                "Tailwind CSS e shadcn/ui (Radix)",
                "Supabase (PostgreSQL e Auth)",
                "Server Actions com validação Zod",
                "Deploy na Vercel com backup do banco",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-cyanStrong" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-cyanStrong hover:underline"
            >
              <Github className="h-4 w-4" />
              Ver o projeto no GitHub
            </a>
          </Card>
        </div>
      </section>

      <section className="border-y border-border/60 bg-muted/30 py-14">
        <div className="container max-w-4xl">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-green" />
            <h2 className="font-display text-2xl font-extrabold tracking-tight">
              Independência
            </h2>
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {DISCLAIMER}
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            O evento é oficial; esta ferramenta é um projeto independente criado
            para apoiar a equipe. Informações oficiais, inscrições e orientações
            devem sempre ser confirmadas nos canais oficiais do FSY.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="container max-w-4xl">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-brand-orange" />
            <h2 className="font-display text-2xl font-extrabold tracking-tight">
              Quem fez
            </h2>
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Desenvolvido por{" "}
            <span className="font-semibold text-foreground">{AUTHOR.name}</span>
            , com foco em resolver o planejamento de verdade e manter o código
            aberto para consulta.
          </p>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-sm font-bold">
                Explore o produto
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Veja a demonstração pública ou leia o guia de planejamento.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link href="/demo" className={publicPrimaryButtonClass()}>
                Demonstração
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/planejamento-fsy"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Guia de planejamento
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
