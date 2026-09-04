"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { savePlan, toggleCompleted, type SavePlanState } from "@/app/actions/plans";
import { cn } from "@/lib/utils";
import { MiniTempleSpinner } from "@/components/brand-logos";

const MAX_TEXTAREA_HEIGHT = 118;

interface PlanEditorProps {
  eventId: string;
  consultantIndex: number;
  consultantName?: string;
  placeholder?: string;
  initialText: string;
  initialCompleted: boolean;
}

export function PlanEditor({
  eventId,
  consultantIndex,
  consultantName,
  placeholder,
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [value]);

  const dirty = value !== baseline;

  const onCheckedChange = (v: boolean) => {
    setChecked(v);
    startCheck(async () => {
      const res = await toggleCompleted(eventId, v, consultantIndex);
      if (res.error) toast.error(res.error);
    });
  };

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="consultantIndex" value={consultantIndex} />
      <input type="hidden" name="isCompleted" value={checked ? "1" : "0"} />

      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-magenta" />
        <span className="text-xs font-semibold text-muted-foreground">
          Planejamento{consultantName ? ` de ${consultantName}` : ""}
        </span>
      </div>

      <Textarea
        ref={textareaRef}
        name="planningText"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          placeholder ??
          "Descreva o que os consultores irão fazer nessa atividade"
        }
        className={cn(
          "min-h-[52px] max-h-[118px] w-full resize-none overflow-y-auto rounded-2xl border-0 bg-muted/40 px-4 py-3.5 text-[15px] leading-relaxed",
          "placeholder:text-muted-foreground/60",
          "focus-visible:bg-background focus-visible:ring-1 focus-visible:ring-ring",
          "transition-colors"
        )}
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Checkbox
            id={`completed-${eventId}-${consultantIndex}`}
            checked={checked}
            disabled={checkPending}
            onCheckedChange={(v) => onCheckedChange(v === true)}
          />
          <Label
            htmlFor={`completed-${eventId}-${consultantIndex}`}
            className="cursor-pointer text-xs text-muted-foreground"
          >
            {checked ? "Atividade planejada" : "Marcar como planejada"}
          </Label>
        </div>

        <div className="flex items-center gap-2">
          {dirty && !pending && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Alterações não salvas
            </span>
          )}
          <Button
            type="submit"
            size="sm"
            disabled={!dirty || pending}
            className="gap-2 rounded-full px-4"
          >
            {pending ? (
              <MiniTempleSpinner className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {pending ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </div>
    </form>
  );
}
