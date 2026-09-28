"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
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
import { cn } from "@/lib/utils";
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
  color,
  onClick,
  href,
}: {
  index: number;
  label: string;
  value: number;
  suffix?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  onClick?: () => void;
  href?: string;
}) {
  const inner = (
    <div className="relative h-full overflow-hidden rounded-3xl border border-border/60 bg-card p-5 shadow-soft transition-shadow duration-300 group-hover:shadow-pop">
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full opacity-30 blur-2xl transition-opacity duration-300 group-hover:opacity-50"
        style={{ backgroundColor: color }}
      />
      <span
        className="relative flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105"
        style={{ backgroundColor: `${color}1A`, color }}
      >
        <Icon className="h-7 w-7" />
      </span>
      <p className="relative mt-4 font-display text-4xl font-black leading-none tracking-tight text-foreground">
        <AnimatedNumber value={value} suffix={suffix} />
      </p>
      <p className="relative mt-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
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

function progressColor(pct: number) {
  return pct >= 100
    ? "#6DB344"
    : pct >= 50
      ? "#01B6D1"
      : pct >= 25
        ? "#F68D2E"
        : "#E10F54";
}

function ProgressRing({
  value,
  color,
  size = 58,
  stroke = 6,
}: {
  value: number;
  color: string;
  size?: number;
  stroke?: number;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-sm font-extrabold tabular-nums"
        style={{ color }}
      >
        {value}%
      </span>
    </div>
  );
}

function CompanyProgressRow({
  index,
  name,
  consultants,
  assistants,
  pct,
}: {
  index: number;
  name: string;
  consultants: string[];
  assistants: string[];
  pct: number;
}) {
  const color = progressColor(pct);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: index * 0.04,
      }}
      className="flex items-center gap-3.5 rounded-2xl border border-border/60 bg-card p-3.5 shadow-soft transition-shadow duration-300 hover:shadow-pop"
    >
      <ProgressRing value={pct} color={color} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-bold text-foreground">
          {name}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {consultants.length > 0 ? (
            consultants.map((n) => (
              <span
                key={n}
                className="inline-flex max-w-full items-center gap-1 rounded-full bg-brand-cyan/15 px-2 py-0.5 text-[11px] font-medium text-brand-ink"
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
            Coord. assistentes: {assistants.join(", ")}
          </p>
        )}
      </div>
    </motion.div>
  );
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

  const companyEvents = events.filter(
    (e) => e.target_roles.includes("CONSULTANTS") && e.requires_planning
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

  const sortedRows = [...rows].sort((a, b) => a.pct - b.pct);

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
        <StatTile
          index={0}
          label="Companhias"
          value={companies.length}
          icon={Building2}
          color="#01B6D1"
          onClick={() => setPlansOpen(true)}
        />
        <StatTile
          index={1}
          label="Atividades"
          value={companyEvents.length}
          icon={ClipboardList}
          color="#F68D2E"
          href="/agenda"
        />
        <StatTile
          index={2}
          label="Conclusão global"
          value={globalPct}
          suffix="%"
          icon={CheckCircle2}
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
          <div className="grid gap-2.5 sm:grid-cols-2">
            {sortedRows.map(
              ({ company, pct, consultants, assistants }, i) => (
                <CompanyProgressRow
                  key={company.id}
                  index={i}
                  name={company.name}
                  consultants={consultants}
                  assistants={assistants}
                  pct={pct}
                />
              )
            )}
          </div>
        )}
      </section>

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
