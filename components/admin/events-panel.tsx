"use client";

import { useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SoftBadge } from "@/components/ui/soft-badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EventForm } from "@/components/admin/event-form";
import { deleteEvent } from "@/app/actions/events";
import { formatDateLong, formatDateShort, formatTime, toDateKey } from "@/lib/utils";
import {
  activityTypeColor,
  activityTypeLabel,
  eventActivityType,
  ROLE_COLORS,
  ROLE_LABELS,
} from "@/lib/constants";
import type { AdminEvent } from "@/app/admin/page";

export function EventsPanel({ events }: { events: AdminEvent[] }) {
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

      <AnimatePresence initial={false}>
        {formOpen && (
          <motion.div
            key="event-form"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <Card className="border-border/60 shadow-soft">
              <CardContent className="p-5">
                <p className="mb-4 font-display text-sm font-bold uppercase tracking-widest text-brand-magenta">
                  {editing ? "Editar atividade" : "Nova atividade"}
                </p>
                <EventForm
                  key={editing?.id ?? "new"}
                  event={editing}
                  onClose={() => setFormOpen(false)}
                />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum evento cadastrado ainda.
        </p>
      ) : (
        <Tabs value={activeDay} onValueChange={setActiveDay}>
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1">
            {dateKeys.map((k) => (
              <TabsTrigger
                key={k}
                value={k}
                className="min-h-[44px] flex-1 rounded-full sm:flex-none"
              >
                {formatDateShort(new Date(`${k}T12:00:00`))}
              </TabsTrigger>
            ))}
          </TabsList>

          {dateKeys.map((k) => (
            <TabsContent key={k} value={k} className="mt-3">
              <div className="space-y-2">
                {(eventsByDay.get(k) ?? []).map((event) => (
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
                            <SoftBadge key={r} color={ROLE_COLORS[r] ?? "#01B6D1"}>
                              {ROLE_LABELS[r] ?? r}
                            </SoftBadge>
                          ))}
                          <SoftBadge color={activityTypeColor(eventActivityType(event))}>
                            {activityTypeLabel(eventActivityType(event))}
                          </SoftBadge>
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
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
