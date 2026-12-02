"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ThemeLogo } from "@/components/shared/brand-logos";
import { FsyCountdown } from "@/components/shared/fsy-countdown";
import { progressColor, ProgressRing } from "@/components/shared/progress-ring";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChangePasswordCard } from "@/features/dashboard/components/change-password-card";
import { DidYouKnowBanner } from "@/features/dashboard/components/did-you-know-banner";
import { LeaderEditDialog } from "@/features/leaders/components/leader-edit-dialog";
import { CompanyPlansModal } from "@/features/planning/components/company-plans-modal";
import {
  completedCompanyEventIds,
  type PlanGroup,
} from "@/features/planning/planning";
import { ROLE_COLORS, ROLE_LABELS } from "@/lib/constants";
import type {
  ActivityPlan,
  CompanySummary,
  FsyEvent,
  ProfileRole,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface CoordinatorRow {
  id: string;
  full_name: string;
  role: string;
}

function Pop({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: index * 0.06,
      }}
      whileHover={{ y: -3 }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

function AnimatedNumber({
  value,
  suffix = "",
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 700;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span className={cn("tabular-nums", className)}>
      {display}
      {suffix}
    </span>
  );
}

function StatTile({
  index,
  label,
  value,
  suffix,
  icon: Icon,
  gradient,
  color,
  onClick,
  href,
}: {
  index: number;
  label: string;
  value: number;
  suffix?: string;
  icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
  gradient: string;
  color: string;
  onClick?: () => void;
  href?: string;
}) {
  const inner = (
    <div
      className={cn(
        "shadow-soft relative h-full overflow-hidden rounded-2xl border border-border/60 p-3 sm:p-5",
        gradient
      )}
    >
      <span
        className="relative flex h-9 w-9 items-center justify-center rounded-lg sm:h-11 sm:w-11 sm:rounded-xl"
        style={{ backgroundColor: `${color}26`, color }}
      >
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
      </span>
      <p className="relative mt-2.5 font-display text-2xl font-black leading-none tracking-tight text-foreground sm:mt-4 sm:text-4xl">
        <AnimatedNumber value={value} suffix={suffix} />
      </p>
      <p className="relative mt-1 text-[9px] font-bold uppercase tracking-wider text-muted-foreground sm:mt-1.5 sm:text-[11px] sm:tracking-widest">
        {label}
      </p>
    </div>
  );

  return (
    <Pop index={index}>
      {href ? (
        <Link href={href} className="group block h-full">
          {inner}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="group block h-full w-full text-left"
        >
          {inner}
        </button>
      )}
    </Pop>
  );
}

function CompanyProgressRow({
  index,
  name,
  consultants,
  assistants,
  pct,
  onOpen,
}: {
  index: number;
  name: string;
  consultants: string[];
  assistants: string[];
  pct: number;
  onOpen: () => void;
}) {
  const color = progressColor(pct);

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: index * 0.04,
      }}
      className="shadow-soft hover:shadow-pop flex w-full items-center gap-2.5 rounded-2xl border border-border/60 bg-card p-3 text-left transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-3.5 sm:p-3.5"
    >
      <ProgressRing value={pct} color={color} size={52} stroke={5} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-bold text-foreground">
          {name}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {consultants.length > 0 ? (
            consultants.map((n) => (
              <span
                key={n}
                className="inline-flex max-w-full items-center gap-1 rounded-full bg-brand-cyan/15 px-2 py-0.5 text-[11px] font-medium text-foreground"
              >
                <UserRound className="h-3 w-3 shrink-0 text-brand-cyanStrong" />
                <span className="truncate">{n}</span>
              </span>
            ))
          ) : (
            <span className="text-[11px] italic text-muted-foreground/70">
              Sem consultores cadastrados
            </span>
          )}
        </div>
        {assistants.length > 0 && (
          <p className="mt-1 truncate text-[11px] text-muted-foreground">
            CAs: {assistants.join(", ")}
          </p>
        )}
      </div>
    </motion.button>
  );
}

interface LeadershipDashboardProps {
  role: ProfileRole;
  displayName: string;
  fsyStartIso: string;
  companies: CompanySummary[];
  events: FsyEvent[];
  plans: ActivityPlan[];
  coordinators: CoordinatorRow[];
  companyGroups: PlanGroup[];
  assistants: PlanGroup[];
  isAdmin: boolean;
  canChangePassword: boolean;
}

function companyCompletion(
  company: CompanySummary,
  companyEvents: FsyEvent[],
  plans: ActivityPlan[],
  consultantCount: number
) {
  const completed = completedCompanyEventIds(
    company.id,
    companyEvents,
    plans,
    consultantCount
  ).size;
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
  canChangePassword,
}: LeadershipDashboardProps) {
  const [plansOpen, setPlansOpen] = useState(false);
  const [focusedCompanyId, setFocusedCompanyId] = useState<string | null>(null);
  const [showAllCompanies, setShowAllCompanies] = useState(false);

  const companyEvents = events.filter(
    (e) => e.target_roles.includes("CONSULTANTS") && e.requires_planning
  );

  const coordinatorById = new Map(coordinators.map((c) => [c.id, c.full_name]));
  const groupById = new Map(companyGroups.map((g) => [g.id, g]));

  const rows = companies.map((company) => {
    const group = groupById.get(company.id);
    const consultantNames = group?.subtitle ?? [];
    const assistantIds = [
      company.assistant_coordinator_male_id,
      company.assistant_coordinator_female_id,
    ].filter((id): id is string => Boolean(id));
    return {
      company,
      pct: companyCompletion(
        company,
        companyEvents,
        plans,
        consultantNames.length
      ),
      consultants: consultantNames,
      assistants: assistantIds
        .map((id) => coordinatorById.get(id))
        .filter((name): name is string => Boolean(name)),
    };
  });

  const globalPct = rows.length
    ? Math.round(rows.reduce((acc, r) => acc + r.pct, 0) / rows.length)
    : 0;

  const sortedRows = [...rows].sort((a, b) => a.pct - b.pct);
  const visibleRows = showAllCompanies ? sortedRows : sortedRows.slice(0, 5);

  return (
    <div className="animate-fade-up space-y-6">
      <div className="shadow-soft relative overflow-hidden rounded-3xl border border-border/60 p-6 sm:p-7">
        <div className="mesh-gradient animate-aurora absolute inset-0" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <ThemeLogo className="hidden h-20 w-auto shrink-0 drop-shadow-sm sm:block lg:h-24" />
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

      <div className="hidden sm:block">
        <DidYouKnowBanner />
      </div>

      <div className="grid grid-cols-2 gap-2.5 min-[360px]:grid-cols-3 sm:gap-4">
        <StatTile
          index={0}
          label="Companhias"
          value={companies.length}
          icon={Building2}
          gradient="tile-yellow"
          color="#8A5B00"
          onClick={() => setPlansOpen(true)}
        />
        <div className="hidden min-[360px]:block">
          <StatTile
            index={1}
            label="Atividades"
            value={companyEvents.length}
            icon={ClipboardList}
            gradient="tile-orange"
            color="#F68D2E"
            href="/agenda"
          />
        </div>
        <StatTile
          index={2}
          label="Conclusão global"
          value={globalPct}
          suffix="%"
          icon={CheckCircle2}
          gradient="tile-green"
          color="#6DB344"
          onClick={() => setPlansOpen(true)}
        />
      </div>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">
              Companhias
            </h2>
            <p className="text-sm text-muted-foreground">
              Progresso de planejamento de todas as companhias
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
            {sortedRows.length}
          </span>
        </div>

        {sortedRows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhuma companhia cadastrada.
          </p>
        ) : (
          <>
            <div className="space-y-2.5">
              {visibleRows.map(
                ({ company, pct, consultants, assistants }, i) => (
                  <CompanyProgressRow
                    key={company.id}
                    index={i}
                    name={company.name}
                    consultants={consultants}
                    assistants={assistants}
                    pct={pct}
                    onOpen={() => setFocusedCompanyId(company.id)}
                  />
                )
              )}
            </div>

            {sortedRows.length > 5 && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllCompanies((v) => !v)}
                  className="shadow-soft flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showAllCompanies ? (
                    <>
                      Mostrar menos
                      <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Mostrar mais ({sortedRows.length - 5})
                      <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {role !== "ASSISTANT_COORDINATOR" && coordinators.length > 0 && (
        <Card className="shadow-soft border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-brand-magenta" />
              Liderança cadastrada
            </CardTitle>
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1 text-sm font-medium text-brand-cyanStrong underline-offset-4 hover:underline"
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
                  <Badge color={ROLE_COLORS[c.role] ?? "#01B6D1"}>
                    {ROLE_LABELS[c.role] ?? c.role}
                  </Badge>
                  {isAdmin && <LeaderEditDialog leader={c} />}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {canChangePassword && <ChangePasswordCard />}

      <CompanyPlansModal
        open={plansOpen || focusedCompanyId !== null}
        onOpenChange={(v) => {
          if (!v) {
            setPlansOpen(false);
            setFocusedCompanyId(null);
          }
        }}
        companies={companyGroups}
        assistants={assistants}
        initialGroupId={focusedCompanyId}
      />
    </div>
  );
}
