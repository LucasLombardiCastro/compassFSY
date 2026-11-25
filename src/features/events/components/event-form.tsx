"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminEvent } from "@/features/admin/types";
import { upsertEvent } from "@/features/events/actions";
import type { FormState } from "@/lib/action-result";
import { ACTIVITY_TYPES, EVENT_COLORS, TARGET_ROLES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface EventFormProps {
  event?: AdminEvent;
  onClose: () => void;
}

export function EventForm({ event, onClose }: EventFormProps) {
  const [state, action, pending] = useActionState(upsertEvent, {} as FormState);
  const [color, setColor] = useState(event?.color_code ?? "#7DE3F4");
  const [activityType, setActivityType] = useState<
    "JOINT" | "SEPARATED" | "NONE"
  >(
    event
      ? event.requires_planning
        ? event.is_separated
          ? "SEPARATED"
          : "JOINT"
        : "NONE"
      : "JOINT"
  );
  const prev = useRef(state);

  useEffect(() => {
    if (state === prev.current) return;
    prev.current = state;
    if (state.success) {
      toast.success(state.success);
      onClose();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state, onClose]);

  return (
    <form action={action} className="space-y-5">
      {event && <input type="hidden" name="id" value={event.id} />}
      <input type="hidden" name="colorCode" value={color} />
      <input type="hidden" name="activityType" value={activityType} />

      <div className="space-y-2">
        <Label htmlFor="title">Título</Label>
        <Input
          id="title"
          name="title"
          defaultValue={event?.title}
          placeholder="Nome da atividade"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="date">Data</Label>
          <Input
            id="date"
            name="date"
            type="date"
            defaultValue={event?.date}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="startTime">Início</Label>
          <Input
            id="startTime"
            name="startTime"
            type="time"
            defaultValue={event?.startTime}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endTime">Fim</Label>
          <Input
            id="endTime"
            name="endTime"
            type="time"
            defaultValue={event?.endTime}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Local</Label>
        <Input
          id="location"
          name="location"
          defaultValue={event?.location}
          placeholder="Local da atividade"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Cor</Label>
        <div className="flex gap-3">
          {EVENT_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setColor(c.value)}
              title={c.label}
              className={cn(
                "h-9 w-9 rounded-full transition-transform hover:scale-110",
                color === c.value &&
                  "ring-2 ring-foreground/40 ring-offset-2 ring-offset-background"
              )}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Quem participa desta atividade?</Label>
        <div className="grid gap-2 sm:grid-cols-2">
          {TARGET_ROLES.map((r) => (
            <label
              key={r.value}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10"
            >
              <Checkbox
                name="targetRoles"
                value={r.value}
                defaultChecked={event?.target_roles.includes(r.value)}
              />
              {r.label}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Tipo de atividade</Label>
        <div className="grid gap-2 sm:grid-cols-3">
          {ACTIVITY_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setActivityType(t.value)}
              className={cn(
                "rounded-xl border p-3 text-left transition-colors",
                activityType === t.value
                  ? "border-primary bg-primary/10 ring-1 ring-primary"
                  : "border-border hover:bg-muted"
              )}
            >
              <p className="text-sm font-semibold">{t.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="gap-2">
          {pending && <MiniTempleSpinner className="h-4 w-4" />}
          {event ? "Salvar alterações" : "Criar evento"}
        </Button>
      </div>
    </form>
  );
}
