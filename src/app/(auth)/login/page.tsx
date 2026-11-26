import { CalendarDays, Sparkles, Users2 } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { FsyLogo, VerticalLogo } from "@/components/shared/brand-logos";
import { LoginForm } from "@/features/auth/components/login-form";
import { getSessionUser } from "@/features/auth/session";
import { sortCompaniesByName } from "@/features/companies/order";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: true },
};

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  const admin = createAdminClient();
  const { data: companies } = await admin
    .from("companies")
    .select("id, name")
    .order("name", { ascending: true });

  const orderedCompanies = sortCompaniesByName(companies ?? []);

  return (
    <div className="theme-light grid min-h-dvh bg-background text-foreground lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-yellow p-12 text-brand-ink lg:flex">
        <div className="brand-yellow-gradient absolute inset-0 opacity-95" />
        <div className="dot-grid absolute inset-0 opacity-25 mix-blend-multiply" />
        <div className="animate-float pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-white/40 blur-3xl" />
        <div className="animate-drift pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-brand-orange/40 blur-3xl" />
        <div className="animate-drift-slow pointer-events-none absolute right-10 top-10 h-24 w-24 rounded-full bg-white/50 blur-xl" />

        <div className="relative flex items-center gap-3">
          <span className="shadow-pop flex h-11 items-center justify-center rounded-2xl bg-white px-3">
            <FsyLogo className="h-5 w-auto" />
          </span>
          <span>
            <span className="block font-display text-xl font-bold leading-none">
              Compass FSY
            </span>
            <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-ink/60">
              Campinas
            </span>
          </span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-balance font-display text-4xl font-black leading-[1.08]">
            Planeje seu dia a dia do{" "}
            <span className="font-medium italic">FSY Campinas 2027</span>.
          </h1>
          <p className="mt-4 text-brand-ink/75">
            Organize sua agenda nos dias do evento e acompanhe o planejamento
            tudo em um único lugar.
          </p>

          <ul className="mt-8 space-y-3">
            {[
              { icon: CalendarDays, label: "05 à 10 de fevereiro" },
              { icon: Users2, label: "Consultores e Coordenadores" },
              { icon: Sparkles, label: "Acompanhamento em tempo real" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-ink/10">
                  <Icon className="h-4 w-4" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-ink/60">
          Compass FSY | Campinas · Planejamento de atividades
        </p>
      </aside>

      <main className="relative flex items-center justify-center overflow-hidden p-6">
        <div className="login-glow pointer-events-none absolute inset-0" />
        <div className="relative w-full max-w-md animate-fade-up">
          <div className="mb-8 flex items-center justify-center gap-5 sm:gap-6">
            <VerticalLogo
              variant="light"
              className="h-32 w-auto drop-shadow-sm sm:h-40"
            />
            <FsyLogo className="h-16 w-auto drop-shadow-sm sm:h-20" />
          </div>
          <LoginForm
            companies={orderedCompanies.map((c) => ({
              id: c.id,
              name: c.name,
            }))}
          />
        </div>
      </main>
    </div>
  );
}
