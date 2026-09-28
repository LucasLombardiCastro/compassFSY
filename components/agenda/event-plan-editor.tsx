"use client";

import { motion } from "framer-motion";
import { CalendarCheck2, Lock, MapPin, NotebookPen, Users } from "lucide-react";
import type { AgendaEventData } from "@/app/agenda/page";
import { cn, formatTime, initials } from "@/lib/utils";
import {
  activityTypeColor,
  activityTypeLabel,
  eventActivityType,
  roleLabel,
  ROLE_COLORS,
} from "@/lib/constants";
import { SoftBadge } from "@/components/ui/soft-badge";
import { PlanEditor } from "@/components/agenda/plan-editor";
import { WarningNotebook } from "@/components/warning-notebook";

interface EventPlanEditorProps {
  event: AgendaEventData;
  consultants: string[];
}

export function NoPlanningNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-3",
        className
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-cyan/20 text-brand-cyanStrong">
        <CalendarCheck2 className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">
          Não requer planejamento
        </p>
        <p className="text-xs text-muted-foreground">
          Esta atividade apenas consta na agenda.
        </p>
      </div>
    </div>
  );
}

export function NoPlanningSummary({
  event,
  className,
}: {
  event: AgendaEventData;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-[15px] font-semibold leading-tight">
            {event.title}
          </p>
          <span className="rounded-full bg-muted-foreground/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Sem planejamento
          </span>
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
          <span>{formatTime(event.start_time)}</span>
          <span className="select-none text-border">|</span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{event.location}</span>
          </span>
        </p>
      </div>
      <Lock
        aria-hidden
        className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground/40"
      />
    </div>
  );
}

export function EventPlanEditor({ event, consultants }: EventPlanEditorProps) {
  if (event.requires_planning === false) {
    return <NoPlanningNotice />;
  }

  if (event.is_separated && consultants.length > 0) {
    return (
      <div className="space-y-5">
        {consultants.map((name, i) => {
          const idx = i + 1;
          const plan = event.plans.find((p) => p.consultantIndex === idx);
          return (
            <motion.div
              key={`${event.id}-${idx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full brand-gradient text-xs font-bold text-brand-ink">
                  {initials(name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {name}
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Consultor(a)
                  </p>
                </div>
              </div>
              <PlanEditor
                eventId={event.id}
                consultantIndex={idx}
                consultantName={name}
                placeholder={`O que ${name} vai fazer nessa atividade?`}
                initialText={plan?.planningText ?? ""}
                initialCompleted={plan?.isCompleted ?? false}
                showHeader={false}
              />
            </motion.div>
          );
        })}
      </div>
    );
  }

  const plan = event.plans.find((p) => p.consultantIndex === 0);
  return (
    <PlanEditor
      eventId={event.id}
      consultantIndex={0}
      placeholder={
        consultants.length > 0
          ? "Descreva o que os consultores irão fazer nessa atividade"
          : "Descreva o planejamento desta atividade"
      }
      initialText={plan?.planningText ?? ""}
      initialCompleted={plan?.isCompleted ?? false}
    />
  );
}

function isEventPlanned(event: AgendaEventData) {
  if (event.requires_planning === false) return true;
  return event.plans.length > 0 && event.plans.every((p) => p.isCompleted);
}

export function EventSummary({
  event,
  className,
}: {
  event: AgendaEventData;
  className?: string;
}) {
  const planned = isEventPlanned(event);
  const type = eventActivityType(event);
  const noPlanning = type === "NONE";

  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[15px] font-semibold leading-tight">
          {event.title}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatTime(event.start_time)} – {formatTime(event.end_time)}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {event.location}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <SoftBadge color={activityTypeColor(type)}>
            {noPlanning && <CalendarCheck2 className="h-3 w-3" />}
            {activityTypeLabel(type)}
          </SoftBadge>
          <SoftBadge color={ROLE_COLORS[event.target_roles[0]] ?? "#01B6D1"}>
            <Users className="h-3 w-3" />
            {event.target_roles.map(roleLabel).join(", ")}
          </SoftBadge>
        </div>
      </div>

      <div className="flex shrink-0 items-center">
        {!noPlanning &&
          (planned ? (
            <NotebookPen className="h-5 w-5 text-brand-green" />
          ) : (
            <WarningNotebook className="h-5 w-5" />
          ))}
      </div>
    </div>
  );
}
