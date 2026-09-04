"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Users,
  UserRound,
} from "lucide-react";
import type { ActivityPlan, Company, FsyEvent, ProfileRole } from "@/lib/types";
import type { PlanGroup } from "@/lib/planning";
import { ROLE_COLORS, ROLE_LABELS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SoftBadge } from "@/components/ui/soft-badge";
import { CompanyPlansModal } from "@/components/agenda/company-plans-modal";
import { LeaderEditDialog } from "@/components/admin/leader-edit-dialog";
import { FsyCountdown } from "@/components/fsy-countdown";
import { FullLogo } from "@/components/brand-logos";

interface CoordinatorRow {
  id: string;
  full_name: string;
  role: string;
}

interface LeadershipDashboardProps {
  role: ProfileRole;
  displayName: string;
  fsyStartIso: string;
  companies: Company[];
  events: FsyEvent[];
  plans: ActivityPlan[];
  coordinators: CoordinatorRow[];
  companyGroups: PlanGroup[];
  assistants: PlanGroup[];
  isAdmin: boolean;
}

function companyCompletion(
  company: Company,
  companyEvents: FsyEvent[],
  plans: ActivityPlan[]
) {
  const companyPlans = plans.filter((p) => p.company_id === company.id);
  const completedEventIds = new Set(
    companyPlans.filter((p) => p.is_completed).map((p) => p.event_id)
  );
  const completed = companyEvents.filter((e) => completedEventIds.has(e.id)).length;
  const total = companyEvents.length;
  return total === 0 ? 100 : Math.round((completed / total) * 100);
}

const ROLE_SUBTITLE: Record<ProfileRole, string> = {
  DIRECTOR: "Visão global do evento",
  COORDINATOR: "Visão geral das companhias",
  ASSISTANT_COORDINATOR: "Companhias sob sua responsabilidade",
};

export function LeadershipDashboard({
  role,
  displayName,
  fsyStartIso,
  companies,
  events,
  plans,
  coordinators,
  companyGroups,
  assistants,
  isAdmin,
}: LeadershipDashboardProps) {
  const [plansOpen, setPlansOpen] = useState(false);

  const companyEvents = events.filter((e) =>
    e.target_roles.includes("CONSULTANTS")
  );

  const coordinatorById = new Map(
    coordinators.map((c) => [c.id, c.full_name])
  );
  const groupById = new Map(companyGroups.map((g) => [g.id, g]));

  const rows = companies.map((company) => {
    const group = groupById.get(company.id);
    const assistantIds = [
      company.assistant_coordinator_male_id,
      company.assistant_coordinator_female_id,
    ].filter((id): id is string => Boolean(id));
    return {
      company,
      pct: companyCompletion(company, companyEvents, plans),
      consultants: group?.subtitle ?? [],
      assistants: assistantIds
        .map((id) => coordinatorById.get(id))
        .filter((name): name is string => Boolean(name)),
    };
  });

  const globalPct = rows.length
    ? Math.round(rows.reduce((acc, r) => acc + r.pct, 0) / rows.length)
    : 0;

  const belowHalf = rows.filter((r) => r.pct < 50);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="relative overflow-hidden rounded-3xl border border-border/60 p-6 shadow-soft sm:p-7">
        <div className="mesh-gradient absolute inset-0" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <FullLogo className="hidden h-16 w-16 shrink-0 rounded-2xl object-cover sm:block lg:h-20 lg:w-20" />
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-wide text-brand-magenta">
                {ROLE_LABELS[role]}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">
                Bem-vindo, {displayName}!
              </h1>
              <p className="text-muted-foreground">{ROLE_SUBTITLE[role]}</p>
            </div>
          </div>
          <FsyCountdown startIso={fsyStartIso} className="shrink-0" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setPlansOpen(true)}
          className="group text-left"
        >
          <Card className="shadow-soft border-border/60 transition-all group-hover:-translate-y-0.5 group-hover:shadow-pop">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5 pt-4 pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Companhias
              </CardTitle>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-cyan/25">
                <Building2 className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-extrabold tracking-tight">
                  {companies.length}
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </CardContent>
          </Card>
        </button>

        <Link href="/agenda" className="group block">
          <Card className="shadow-soft border-border/60 transition-all group-hover:-translate-y-0.5 group-hover:shadow-pop">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5 pt-4 pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Atividades
              </CardTitle>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-orange/20">
                <ClipboardList className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-extrabold tracking-tight">
                  {companyEvents.length}
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <button
          type="button"
          onClick={() => setPlansOpen(true)}
          className="group text-left"
        >
          <Card className="shadow-soft border-border/60 transition-all group-hover:-translate-y-0.5 group-hover:shadow-pop">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5 pt-4 pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Conclusão global
              </CardTitle>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-green/20">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-extrabold tracking-tight">
                  {globalPct}%
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </CardContent>
          </Card>
        </button>
      </div>

      <Card className="shadow-soft border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4 text-brand-orange" />
            Companhias abaixo de 50%
          </CardTitle>
        </CardHeader>
        <CardContent>
          {belowHalf.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma companhia abaixo de 50%. Ótimo trabalho!
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {belowHalf.map(({ company, pct, consultants, assistants }) => (
                <li key={company.id} className="py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-display text-sm font-bold">
                      {company.name}
                    </p>
                    <SoftBadge color={pct < 25 ? "#E10F54" : "#C2620E"}>
                      {pct}%
                    </SoftBadge>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct < 25 ? "#E10F54" : "#F68D2E",
                      }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3 text-xs">
                    <div className="min-w-0">
                      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                        <UserRound className="h-3.5 w-3.5 text-brand-cyanStrong" />
                        Consultores
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {consultants.length > 0 ? (
                          consultants.map((name) => (
                            <span
                              key={name}
                              className="inline-flex items-center gap-1 rounded-full bg-brand-cyan/20 px-2.5 py-1 font-semibold text-brand-ink"
                            >
                              <UserRound className="h-3 w-3 text-brand-cyanStrong" />
                              {name}
                            </span>
                          ))
                        ) : (
                          <span className="italic text-muted-foreground/70">
                            Sem consultores cadastrados
                          </span>
                        )}
                      </div>
                    </div>

                    {assistants.length > 0 && (
                      <div>
                        <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                          <UserRound className="h-3.5 w-3.5 text-brand-magenta" />
                          Coord. assistentes
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {assistants.map((name) => (
                            <span
                              key={name}
                              className="inline-flex items-center gap-1 rounded-full bg-brand-magenta/10 px-2.5 py-1 font-semibold text-brand-magenta"
                            >
                              <UserRound className="h-3 w-3" />
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {coordinators.length > 0 && (
        <Card className="shadow-soft border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-brand-magenta" />
              Liderança cadastrada
            </CardTitle>
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1 text-sm font-medium text-primary-foreground underline-offset-4 hover:underline"
              >
                Gerenciar
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </CardHeader>
          <CardContent className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
            {coordinators.map((c, i) => (
              <div
                key={c.id}
                className={`flex items-center justify-between gap-3 text-sm ${
                  i % 2 === 1
                    ? "sm:border-l sm:border-border/70 sm:pl-4"
                    : "sm:pr-2"
                }`}
              >
                <span className="truncate">{c.full_name}</span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <SoftBadge color={ROLE_COLORS[c.role] ?? "#01B6D1"}>
                    {ROLE_LABELS[c.role] ?? c.role}
                  </SoftBadge>
                  {isAdmin && <LeaderEditDialog leader={c} />}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <CompanyPlansModal
        open={plansOpen}
        onOpenChange={setPlansOpen}
        companies={companyGroups}
        assistants={assistants}
      />
    </div>
  );
}
