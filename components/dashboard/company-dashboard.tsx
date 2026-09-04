import Link from "next/link";
import { CalendarDays, UserRound } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Company, ActivityPlan } from "@/lib/types";
import { getFsyStartIso, toDateKey } from "@/lib/utils";
import { ScriptureEditor } from "@/components/dashboard/scripture-editor";
import { FsyCountdown } from "@/components/fsy-countdown";
import { FullLogo } from "@/components/brand-logos";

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

  const dayKeys = Array.from(
    new Set(companyEvents.map((e) => toDateKey(e.start_time)))
  ).sort();

  const perDay = dayKeys.map((key) => {
    const dayEvents = companyEvents.filter(
      (e) => toDateKey(e.start_time) === key
    );
    const done = dayEvents.filter((e) => completedEventIds.has(e.id)).length;
    const pct =
      dayEvents.length === 0 ? 0 : Math.round((done / dayEvents.length) * 100);
    return { key, total: dayEvents.length, done, pct };
  });

  const formatDayKey = (key: string) =>
    new Intl.DateTimeFormat("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(`${key}T12:00:00`));

  const dayBarColor = (pct: number) =>
    pct >= 100 ? "#6DB344" : pct >= 50 ? "#01B6D1" : "#F68D2E";

  const fsyStartIso = getFsyStartIso(companyEvents);

  return (
    <div className="space-y-10 animate-fade-up">
      <div className="relative overflow-hidden rounded-3xl border border-border/60 p-6 shadow-soft sm:p-8">
        <div className="mesh-gradient absolute inset-0" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <FullLogo className="mt-1 h-16 w-16 shrink-0 rounded-2xl object-cover sm:h-20 sm:w-20" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-cyanStrong">
                Bem-vindo à companhia
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {company.name}
              </h1>
              <ScriptureEditor
                companyId={companyId}
                initialScripture={company.scripture}
              />
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
            <Link
              href="/agenda"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-ink/90"
            >
              <CalendarDays className="h-4 w-4" />
              Ver agenda
            </Link>
            <FsyCountdown startIso={fsyStartIso} />
          </div>
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Consultores
          </h2>
          {consultants.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nenhum consultor cadastrado.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-3">
              {consultants.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-border/60 bg-card px-2 py-4 text-center shadow-soft"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-cyan/25 text-brand-cyanStrong">
                    <UserRound className="h-7 w-7" />
                  </span>
                  <span className="w-full break-words text-sm font-medium leading-tight text-foreground">
                    {c.consultant_name}
                  </span>
                </div>
              ))}
            </div>
          )}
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

      {perDay.length > 0 && (
        <section className="max-w-xl">
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            % do planejamento por dia
          </h2>
          <div className="mt-3 divide-y divide-border/70">
            {perDay.map((day) => {
              const color = dayBarColor(day.pct);
              return (
                <div key={day.key} className="flex items-center gap-3 py-2.5">
                  <span className="w-24 shrink-0 text-sm font-medium capitalize text-foreground">
                    {formatDayKey(day.key)}
                  </span>
                  <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${day.pct}%`, backgroundColor: color }}
                    />
                  </div>
                  <span
                    className="w-12 shrink-0 text-right font-display text-sm font-bold tabular-nums tracking-tight"
                    style={{ color }}
                  >
                    {day.pct}%
                  </span>
                  <span className="w-10 shrink-0 text-right text-[11px] font-semibold text-muted-foreground">
                    {day.done}/{day.total}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
