"use client";

import { CalendarCheck2, MapPin, NotebookPen } from "lucide-react";
import { useState } from "react";

import { WarningNotebook } from "@/components/shared/warning-notebook";
import type { AgendaEventData } from "@/features/agenda/types";
import { PersonCarousel } from "@/features/planning/components/person-carousel";
import { PlanEditor } from "@/features/planning/components/plan-editor";
import { cn, formatTime } from "@/lib/utils";

interface EventPlanEditorProps {
  event: AgendaEventData;
  consultants: string[];
  saveSignal?: number;
}

function NoPlanningNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-dashed border-border bg-muted px-4 py-3",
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
            <span className="break-words">{event.location}</span>
          </span>
        </p>
      </div>
    </div>
  );
}

export function EventPlanEditor({
  event,
  consultants,
  saveSignal = 0,
}: EventPlanEditorProps) {
  if (event.requires_planning === false) {
    return <NoPlanningNotice />;
  }

  if (event.is_separated && consultants.length > 0) {
    return (
      <SeparatedPlanEditors
        event={event}
        consultants={consultants}
        saveSignal={saveSignal}
      />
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
      saveSignal={saveSignal}
    />
  );
}

function SeparatedPlanEditors({
  event,
  consultants,
  saveSignal,
}: {
  event: AgendaEventData;
  consultants: string[];
  saveSignal: number;
}) {
  const [activeIndex, setActiveIndex] = useState(1);
  const active = consultants.some((_, i) => i + 1 === activeIndex)
    ? activeIndex
    : 1;

  return (
    <div className="min-w-0 space-y-4">
      <PersonCarousel
        people={consultants.map((name, i) => {
          const idx = i + 1;
          const plan = event.plans.find((p) => p.consultantIndex === idx);
          return {
            consultantIndex: idx,
            name,
            done: plan?.isCompleted ?? false,
          };
        })}
        value={active}
        onChange={setActiveIndex}
      />

      {consultants.map((name, i) => {
        const idx = i + 1;
        const plan = event.plans.find((p) => p.consultantIndex === idx);
        return (
          <div
            key={`${event.id}-${idx}`}
            className={cn(idx !== active && "hidden")}
          >
            <PlanEditor
              eventId={event.id}
              consultantIndex={idx}
              consultantName={name}
              placeholder={`O que ${name} vai fazer nessa atividade?`}
              initialText={plan?.planningText ?? ""}
              initialCompleted={plan?.isCompleted ?? false}
              showHeader={false}
              visible={idx === active}
              saveSignal={saveSignal}
            />
          </div>
        );
      })}
    </div>
  );
}

function isEventPlanned(event: AgendaEventData) {
  if (event.requires_planning === false) return true;
  return event.plans.length > 0 && event.plans.every((p) => p.isCompleted);
}

export function EventSummary({
  event,
  className,
  pulseWarning = false,
}: {
  event: AgendaEventData;
  className?: string;
  pulseWarning?: boolean;
}) {
  const planned = isEventPlanned(event);
  const noPlanning = event.requires_planning === false;

  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[15px] font-semibold leading-tight">
          {event.title}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
          <span>
            {formatTime(event.start_time)} – {formatTime(event.end_time)}
          </span>
          <span className="select-none text-border">|</span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="break-words">{event.location}</span>
          </span>
        </p>
      </div>

      <div className="flex shrink-0 items-center">
        {!noPlanning &&
          (planned ? (
            <NotebookPen className="h-5 w-5 text-brand-green" />
          ) : (
            <WarningNotebook className="h-5 w-5" pulse={pulseWarning} />
          ))}
      </div>
    </div>
  );
}
