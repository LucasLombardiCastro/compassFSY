"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EventForm } from "@/components/admin/event-form";
import { deleteEvent } from "@/app/actions/events";
import { formatDateLong, formatTime } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/constants";
import type { AdminEvent } from "@/app/admin/page";

export function EventsPanel({ events }: { events: AdminEvent[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | undefined>();
  const [pending, startDelete] = useTransition();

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
        <Button
          onClick={() => {
            setEditing(undefined);
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Novo evento
        </Button>
      </div>

      <div className="space-y-2">
        {events.map((event) => (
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
                  {formatTime(event.start_time)} – {formatTime(event.end_time)} ·{" "}
                  {event.location}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {event.target_roles.map((r) => (
                    <Badge key={r} variant="outline">
                      {ROLE_LABELS[r] ?? r}
                    </Badge>
                  ))}
                  <Badge variant="secondary">
                    {event.is_separated ? "Companhia Separada" : "Companhia Junta"}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setEditing(event);
                    setOpen(true);
                  }}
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar evento" : "Novo evento"}
            </DialogTitle>
          </DialogHeader>
          <EventForm
            key={editing?.id ?? "new"}
            event={editing}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
