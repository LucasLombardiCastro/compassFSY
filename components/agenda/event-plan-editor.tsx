"use client";

import { MapPin, NotebookPen, Users } from "lucide-react";
import type { AgendaEventData } from "@/app/agenda/page";
import { cn, formatTime } from "@/lib/utils";
import { activityTypeColor, activityTypeLabel, roleLabel, ROLE_COLORS } from "@/lib/constants";
import { SoftBadge } from "@/components/ui/soft-badge";
import { PlanEditor } from "@/components/agenda/plan-editor";
import { WarningNotebook } from "@/components/warning-notebook";

interface EventPlanEditorProps {
  event: AgendaEventData;
  consultants: string[];
}

export function EventPlanEditor({ event, consultants }: EventPlanEditorProps) {
  if (event.is_separated && consultants.length > 0) {
    return (
      <div className="space-y-1 divide-y divide-border/50">
        {consultants.map((name, i) => {
          const idx = i + 1;
          const plan = event.plans.find((p) => p.consultantIndex === idx);
          return (
            <PlanEditor
              key={`${event.id}-${idx}`}
              eventId={event.id}
              consultantIndex={idx}
              consultantName={name}
              placeholder={`Descreva o que o(a) ${name} vai fazer nessa atividade`}
              initialText={plan?.planningText ?? ""}
              initialCompleted={plan?.isCompleted ?? false}
            />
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
          <MapPin className="h-3.5 w-3.5" />
          {event.location}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <SoftBadge color={activityTypeColor(event.is_separated)}>
            {activityTypeLabel(event.is_separated)}
          </SoftBadge>
          <SoftBadge
            color={ROLE_COLORS[event.target_roles[0]] ?? "#01B6D1"}
          >
            <Users className="h-3 w-3" />
            {event.target_roles.map(roleLabel).join(", ")}
          </SoftBadge>
        </div>
      </div>

      <div className="flex shrink-0 items-center">
        {planned ? (
          <NotebookPen className="h-5 w-5 text-brand-green" />
        ) : (
          <WarningNotebook className="h-5 w-5" />
        )}
      </div>
    </div>
  );
}
