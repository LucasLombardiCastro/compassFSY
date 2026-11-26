import { CalendarDays, UserRound } from "lucide-react";
import Link from "next/link";

import { ThemeLogo } from "@/components/shared/brand-logos";
import { FsyCountdown } from "@/components/shared/fsy-countdown";
import { DayProgressCards } from "@/features/dashboard/components/day-progress-cards";
import { DidYouKnowBanner } from "@/features/dashboard/components/did-you-know-banner";
import { completedCompanyEventIds } from "@/features/planning/planning";
import { ScriptureEditor } from "@/features/scripture/components/scripture-editor";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActivityPlan, Company } from "@/lib/types";
import { getFsyStartIso, toDateKey } from "@/lib/utils";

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
  const companyEvents = (eventsRes.data ?? []).filter(
    (e) => e.target_roles.includes("CONSULTANTS") && e.requires_planning
  );
  const plans = plansRes.data as ActivityPlan[];

  const completedEventIds = completedCompanyEventIds(
    companyId,
    companyEvents,
    plans,
    consultants.length
  );
  const coordinators = coordinatorsRes.data ?? [];

  const coordNames = coordinators
    .filter(
      (c) =>
        c.id === company.assistant_coordinator_male_id ||
        c.id === company.assistant_coordinator_female_id
    )
    .map((c) => c.full_name);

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

  const dayCards = perDay.map((day) => ({
    dateKey: day.key,
    label: formatDayKey(day.key),
    total: day.total,
    done: day.done,
    pct: day.pct,
  }));

  const fsyStartIso = getFsyStartIso(companyEvents);

  return (
    <div className="animate-fade-up space-y-10">
      <div className="shadow-soft relative overflow-hidden rounded-3xl border border-border/60 p-6 sm:p-8">
        <div className="mesh-gradient animate-aurora absolute inset-0" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <ThemeLogo className="mt-1 hidden h-20 w-auto shrink-0 drop-shadow-sm sm:block sm:h-24" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-cyanStrong">
                Bem-Vindo à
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
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-ink/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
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
            <div className="mt-3 flex flex-nowrap gap-1.5 sm:gap-2.5">
              {consultants.map((c) => (
                <div
                  key={c.id}
                  className="shadow-soft flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-card px-1 py-2.5 text-center sm:gap-2 sm:rounded-2xl sm:px-2 sm:py-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-cyan/25 text-brand-cyanStrong sm:h-14 sm:w-14">
                    <UserRound className="h-4 w-4 sm:h-7 sm:w-7" />
                  </span>
                  <span className="w-full break-words text-[10px] font-medium leading-tight text-foreground sm:text-sm">
                    {c.consultant_name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="font-display text-sm font-semibold normal-case tracking-widest text-muted-foreground">
            CAs
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {coordNames.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum CA atribuído.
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

      <DidYouKnowBanner />

      {perDay.length > 0 && (
        <section>
          <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            % do planejamento por dia
          </h2>
          <div className="mt-3">
            <DayProgressCards days={dayCards} />
          </div>
        </section>
      )}
    </div>
  );
}
