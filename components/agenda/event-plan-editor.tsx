"use client";

import { MapPin } from "lucide-react";
import type { AgendaEventData } from "@/app/agenda/page";
import { formatTime } from "@/lib/utils";
import { PlanEditor } from "@/components/agenda/plan-editor";

interface EventPlanEditorProps {
  event: AgendaEventData;
  consultants: string[];
}

export function EventPlanEditor({ event, consultants }: EventPlanEditorProps) {
  if (event.is_separated && consultants.length > 0) {
    return (
      <div className="space-y-2">
        {consultants.map((name, i) => {
          const idx = i + 1;
          const plan = event.plans.find((p) => p.consultantIndex === idx);
          return (
            <PlanEditor
              key={`${event.id}-${idx}`}
              eventId={event.id}
              consultantIndex={idx}
              consultantName={name}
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
      initialText={plan?.planningText ?? ""}
      initialCompleted={plan?.isCompleted ?? false}
    />
  );
}

export function EventSummary({ event }: { event: AgendaEventData }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="font-medium leading-tight">{event.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatTime(event.start_time)} – {formatTime(event.end_time)}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          {event.location}
        </p>
      </div>
      <span
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ backgroundColor: event.color_code }}
      />
    </div>
  );
}
