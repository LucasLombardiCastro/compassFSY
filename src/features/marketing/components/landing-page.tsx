import { ArrowDown } from "lucide-react";
import Link from "next/link";

import { JsonLd } from "@/components/shared/json-ld";
import { AgendaWindowPreview } from "@/features/marketing/components/agenda-window-preview";
import { BrandVideo } from "@/features/marketing/components/brand-video";
import { EntryDialog } from "@/features/marketing/components/entry-dialog";
import { PublicShell } from "@/features/marketing/components/public-shell";
import { SectionLabel } from "@/features/marketing/components/section-label";
import { HERO_STATS } from "@/features/marketing/content";
import {
  eventSchema,
  jsonLdGraph,
  organizationSchema,
  webApplicationSchema,
  websiteSchema,
} from "@/lib/seo";

const secondaryLinkClass =
  "inline-flex items-center gap-2 text-sm font-semibold text-foreground underline decoration-brand-yellow decoration-2 underline-offset-4 transition-colors hover:decoration-brand-yellow-deep";

export function LandingPage() {
  return (
    <PublicShell>
      <JsonLd
        data={jsonLdGraph(
          organizationSchema(),
          websiteSchema(),
          webApplicationSchema(),
          eventSchema()
        )}
      />

      <Hero />
      <Essentials />
      <Participants />
    </PublicShell>
  );
}

function Hero() {
  return (
    <section className="border-b border-border/70">
      <div className="container flex flex-col items-center py-14 text-center sm:py-20 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24 lg:text-left">
        <div className="relative order-1 w-full max-w-[220px] animate-fade-up sm:max-w-[280px] lg:order-2 lg:max-w-none">
          <div className="relative isolate aspect-square min-w-0 overflow-hidden rounded-md border border-brand-ink/10 bg-brand-ink transition-transform duration-500 hover:scale-[1.02]">
            <BrandVideo
              src="/images/brand/fsycampinas.webm"
              poster="/images/brand/fsycampinas-poster.jpg"
            />
          </div>
          <p className="mt-4 hidden text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:block lg:text-left">
            Tema 2027 · Alegrar-se em Cristo
          </p>
        </div>

        <div className="order-2 mt-8 w-full max-w-3xl sm:mt-10 lg:order-1 lg:mt-0">
          <h1
            className="animate-fade-up font-display text-5xl font-black leading-none tracking-tight sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "80ms" }}
          >
            Compass FSY
            <span className="animate-period text-brand-yellow">.</span>
          </h1>

          <p
            className="mx-auto mt-4 max-w-xl animate-fade-up text-balance font-display text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl lg:mx-0"
            style={{ animationDelay: "140ms" }}
          >
            O FSY começa antes do dia 0.
          </p>

          <div
            className="mt-8 flex animate-fade-up flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6 lg:justify-start"
            style={{ animationDelay: "200ms" }}
          >
            <EntryDialog label="Entrar no sistema" size="lg" />
            <Link href="#essencial" className={secondaryLinkClass}>
              Ver o que tem dentro
              <ArrowDown className="h-4 w-4" />
            </Link>
          </div>

          <p
            className="mt-4 animate-fade-up text-xs leading-relaxed text-muted-foreground"
            style={{ animationDelay: "240ms" }}
          >
            Acesso restrito à equipe. Visitantes entram em modo somente leitura.
          </p>

          <dl
            className="mx-auto mt-10 grid max-w-md animate-fade-up grid-cols-3 gap-6 border-t border-border/70 pt-6 text-left lg:mx-0"
            style={{ animationDelay: "300ms" }}
          >
            {HERO_STATS.map((item) => (
              <div key={item.label}>
                <dt className="sr-only">{item.label}</dt>
                <dd>
                  <span className="block font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {item.value}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-muted-foreground">
                    {item.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Essentials() {
  return (
    <section
      id="essencial"
      className="scroll-mt-24 border-b border-border/70 py-16 sm:py-20"
    >
      <div className="container max-w-4xl text-center">
        <div className="flex justify-center">
          <SectionLabel>Agenda + Plano</SectionLabel>
        </div>

        <h2 className="mx-auto mt-5 text-balance font-display text-3xl font-black tracking-tight sm:text-4xl">
          Dê uma olhada!
        </h2>

        <div className="text-left">
          <AgendaWindowPreview />
        </div>
      </div>
    </section>
  );
}

function Participants() {
  return (
    <section className="border-b border-border/70 bg-card/40 py-16 text-center sm:py-20">
      <div className="container flex flex-col items-center">
        <SectionLabel>Quem participa</SectionLabel>

        <h2 className="mt-5 max-w-4xl text-balance font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          O FSY é feito de pessoas
          <span className="animate-period text-brand-yellow">.</span>
        </h2>

        <div className="mt-10 w-full max-w-md">
          <div className="relative isolate aspect-square min-w-0 overflow-hidden rounded-md border border-brand-ink/10 bg-brand-ink transition-transform duration-500 hover:scale-[1.02]">
            <BrandVideo
              src="/images/brand/jovensInscritos.webm"
              poster="/images/brand/jovensInscritos-poster.jpg"
            />
          </div>
          <p className="sr-only">659 jovens inscritos no FSY Campinas 2027.</p>
        </div>
      </div>
    </section>
  );
}
