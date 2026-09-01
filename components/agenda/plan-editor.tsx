"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { savePlan, toggleCompleted, type SavePlanState } from "@/app/actions/plans";

interface PlanEditorProps {
  eventId: string;
  consultantIndex: number;
  consultantName?: string;
  initialText: string;
  initialCompleted: boolean;
}

export function PlanEditor({
  eventId,
  consultantIndex,
  consultantName,
  initialText,
  initialCompleted,
}: PlanEditorProps) {
  const [value, setValue] = useState(initialText);
  const [baseline, setBaseline] = useState(initialText);
  const [checked, setChecked] = useState(initialCompleted);
  const [state, action, pending] = useActionState(savePlan, {} as SavePlanState);
  const prev = useRef(state);
  const valueRef = useRef(value);
  valueRef.current = value;

  const [checkPending, startCheck] = useTransition();

  useEffect(() => {
    if (state === prev.current) return;
    prev.current = state;
    if (state.success) {
      toast.success(state.success);
      setBaseline(valueRef.current);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  const dirty = value !== baseline;

  const onCheckedChange = (v: boolean) => {
    setChecked(v);
    startCheck(async () => {
      const res = await toggleCompleted(eventId, v, consultantIndex);
      if (res.error) toast.error(res.error);
    });
  };

  return (
    <div className="rounded-lg border bg-background p-3 space-y-3">
      {consultantName && (
        <p className="text-sm font-medium">{consultantName}</p>
      )}
      <Textarea
        name="planningText"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Descreva o planejamento desta atividade..."
        className="min-h-[90px]"
      />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Checkbox
            id={`completed-${eventId}-${consultantIndex}`}
            checked={checked}
            disabled={checkPending}
            onCheckedChange={(v) => onCheckedChange(v === true)}
          />
          <Label
            htmlFor={`completed-${eventId}-${consultantIndex}`}
            className="text-xs font-normal"
          >
            Atividade planejada
          </Label>
        </div>
        <form action={action}>
          <input type="hidden" name="eventId" value={eventId} />
          <input type="hidden" name="consultantIndex" value={consultantIndex} />
          <input type="hidden" name="isCompleted" value={checked ? "1" : "0"} />
          <Button
            type="submit"
            size="touch"
            disabled={!dirty || pending}
            className="gap-2"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {pending ? "Salvando..." : "Salvar Planejamento"}
          </Button>
        </form>
      </div>
      {dirty && (
        <p className="text-xs text-muted-foreground">Alterações não salvas</p>
      )}
    </div>
  );
}
