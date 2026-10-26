"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import type { AdminEvent } from "@/app/(app)/admin/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DayCarousel } from "@/features/agenda/components/day-carousel";
import { DressCodeEditor } from "@/features/agenda/components/dress-code-editor";
import { deleteEvent } from "@/features/events/actions";
import { EventForm } from "@/features/events/components/event-form";
import {
  activityTypeColor,
  activityTypeLabel,
  eventActivityType,
  ROLE_COLORS,
  ROLE_LABELS,
} from "@/lib/constants";
import { formatDateLong, formatTime, toDateKey } from "@/lib/utils";

export function EventsPanel({
  events,
  dressCodes,
}: {
  events: AdminEvent[];
  dressCodes: Record<string, string>;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | undefined>();
  const [pending, startDelete] = useTransition();

  const dateKeys = useMemo(() => {
    const keys = Array.from(
      new Set(events.map((e) => toDateKey(e.start_time)))
    ).sort();
    return keys;
  }, [events]);

  const [activeDay, setActiveDay] = useState<string>(dateKeys[0] ?? "");

  useEffect(() => {
    if (dateKeys.length > 0 && !dateKeys.includes(activeDay)) {
      setActiveDay(dateKeys[0] ?? "");
    }
  }, [dateKeys, activeDay]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, AdminEvent[]>();
    for (const e of events) {
      const k = toDateKey(e.start_time);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
    return map;
  }, [events]);

  const openCreate = () => {
    setEditing(undefined);
    setFormOpen(true);
  };

  const openEdit = (event: AdminEvent) => {
    setEditing(event);
    setFormOpen(true);
  };

  const handleDelete = (id: string) => {
    startDelete(async () => {
      const res = await deleteEvent(id);
      if (res.error) toast.error(res.error);
      else toast.success(res.success);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {events.length} evento(s) cadastrado(s)
        </p>
        <Button onClick={openCreate} className="gap-2 rounded-full">
          <Plus className="h-4 w-4" />
          Nova atividade
        </Button>
      </div>

      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum evento cadastrado ainda.
        </p>
      ) : (
        <div className="space-y-4">
          <DayCarousel
            days={dateKeys}
            value={activeDay}
            onChange={setActiveDay}
          />

          <DressCodeEditor
            key={activeDay}
            date={activeDay}
            dressCode={dressCodes[activeDay] ?? ""}
          />

          <div className="space-y-2">
            {(eventsByDay.get(activeDay) ?? []).map((event) => (
              <Card key={event.id} className="shadow-soft border-border/60">
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: event.color_code }}
                      />
                      <p className="font-semibold">{event.title}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDateLong(event.start_time)} ·{" "}
                      {formatTime(event.start_time)} –{" "}
                      {formatTime(event.end_time)} · {event.location}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {event.target_roles.map((r) => (
                        <Badge key={r} color={ROLE_COLORS[r] ?? "#01B6D1"}>
                          {ROLE_LABELS[r] ?? r}
                        </Badge>
                      ))}
                      <Badge
                        color={activityTypeColor(eventActivityType(event))}
                      >
                        {activityTypeLabel(eventActivityType(event))}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(event)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={pending}
                      onClick={() => handleDelete(event.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Dialog
        open={formOpen}
        onOpenChange={(v) => {
          setFormOpen(v);
          if (!v) setEditing(undefined);
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? "Editar atividade" : "Nova atividade"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Formulário para criar ou editar uma atividade da agenda.
            </DialogDescription>
          </DialogHeader>
          <EventForm
            key={editing?.id ?? "new"}
            event={editing}
            onClose={() => {
              setFormOpen(false);
              setEditing(undefined);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
