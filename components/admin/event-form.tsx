"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { upsertEvent, type EventActionState } from "@/app/actions/events";
import type { AdminEvent } from "@/app/admin/page";

const TARGET_ROLES = [
  { value: "COMPANY", label: "Companhias" },
  { value: "ASSISTANT_COORDINATOR", label: "Coord. Assistentes" },
  { value: "STAFF", label: "Staff" },
];

interface EventFormProps {
  event?: AdminEvent;
  onClose: () => void;
}

export function EventForm({ event, onClose }: EventFormProps) {
  const [state, action, pending] = useActionState(
    upsertEvent,
    {} as EventActionState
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
    <form action={action} className="space-y-4">
      {event && <input type="hidden" name="id" value={event.id} />}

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startTime">Início</Label>
          <Input
            id="startTime"
            name="startTime"
            type="datetime-local"
            defaultValue={event?.startLocal}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endTime">Fim</Label>
          <Input
            id="endTime"
            name="endTime"
            type="datetime-local"
            defaultValue={event?.endLocal}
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
        <Label htmlFor="colorCode">Cor</Label>
        <Input
          id="colorCode"
          name="colorCode"
          type="color"
          defaultValue={event?.color_code ?? "#3B82F6"}
          className="h-9 w-16 p-1"
        />
      </div>

      <div className="space-y-2">
        <Label>Quem planeja esta atividade?</Label>
        <div className="flex flex-wrap gap-4">
          {TARGET_ROLES.map((r) => (
            <label key={r.value} className="flex items-center gap-2 text-sm">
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

      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          name="isSeparated"
          defaultChecked={event?.is_separated ?? false}
        />
        Planejamento separado por consultor
      </label>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="gap-2">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {event ? "Salvar alterações" : "Criar evento"}
        </Button>
      </div>
    </form>
  );
}
