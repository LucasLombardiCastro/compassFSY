import Link from "next/link";
import { CalendarDays, UserRound } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Company, ActivityPlan } from "@/lib/types";
import { ScriptureEditor } from "@/components/dashboard/scripture-editor";

interface CompanyDashboardProps {
  companyId: string;
}

export async function CompanyDashboard({ companyId }: CompanyDashboardProps) {
  const admin = createAdminClient();

  const [companyRes, consultantsRes, eventsRes, plansRes, coordinatorsRes] =
    await Promise.all([
      admin.from("companies").select("*").eq("id", companyId).single(),
      admin
        .from("company_consultants")
        .select("*")
        .eq("company_id", companyId)
        .order("created_at"),
      admin.from("events").select("*").order("start_time"),
      admin.from("activity_plans").select("*").eq("company_id", companyId),
      admin.from("profiles").select("id, full_name"),
    ]);

  const company = companyRes.data as Company | null;
  if (!company) return <p>Companhia não encontrada.</p>;

  const consultants = consultantsRes.data ?? [];
  const companyEvents = (eventsRes.data ?? []).filter((e) =>
    e.target_roles.includes("CONSULTANTS")
  );
  const plans = plansRes.data as ActivityPlan[];

  const completedEventIds = new Set(
    plans.filter((p) => p.is_completed).map((p) => p.event_id)
  );
  const pending = companyEvents.filter((e) => !completedEventIds.has(e.id));
  const coordinators = coordinatorsRes.data ?? [];

  const coordNames = coordinators
    .filter(
      (c) =>
        c.id === company.assistant_coordinator_male_id ||
        c.id === company.assistant_coordinator_female_id
    )
    .map((c) => c.full_name);

  const progress =
    companyEvents.length === 0
      ? 100
      : Math.round(
          ((companyEvents.length - pending.length) / companyEvents.length) * 100
        );

  return (
    <div className="space-y-10 animate-fade-up">
      <div className="relative overflow-hidden rounded-3xl border border-border/60 p-8 shadow-soft">
        <div className="mesh-gradient absolute inset-0" />

        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-cyanStrong">
            Sua companhia
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {company.name}
            </h1>
            <Link
              href="/agenda"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-ink/90"
            >
              <CalendarDays className="h-4 w-4" />
              Ver agenda
            </Link>
          </div>

          <ScriptureEditor
            companyId={companyId}
            initialScripture={company.scripture}
          />
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Consultores
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {consultants.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum consultor cadastrado.
              </p>
            ) : (
              consultants.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-medium"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-green" />
                  {c.consultant_name}
                </span>
              ))
            )}
          </div>
        </section>

        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Coordenadores Assistentes
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {coordNames.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum coordenador atribuído.
              </p>
            ) : (
              coordNames.map((n) => (
                <span
                  key={n}
                  className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-medium"
                >
                  <UserRound className="h-3.5 w-3.5 text-brand-magenta" />
                  {n}
                </span>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="max-w-md">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-muted-foreground">
            Progresso do planejamento
          </span>
          <span className="font-display font-bold text-foreground">{progress}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="brand-gradient h-full rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {pending.length === 0
            ? "Todas as atividades foram planejadas. Muito bem!"
            : `${pending.length} atividade(s) ainda aguardando planejamento.`}
        </p>
      </section>
    </div>
  );
}
