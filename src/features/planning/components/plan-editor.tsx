"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useActionState } from "react";
import { toast } from "sonner";

import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { savePlan, toggleCompleted } from "@/features/planning/actions";
import type { FormState } from "@/lib/action-result";
import { cn } from "@/lib/utils";

const MAX_TEXTAREA_HEIGHT = 320;

interface PlanEditorProps {
  eventId: string;
  consultantIndex: number;
  consultantName?: string;
  placeholder?: string;
  initialText: string;
  initialCompleted: boolean;
  showHeader?: boolean;
  /** False while the editor is hidden by a selector; recalculates height when
   * it becomes visible again. */
  visible?: boolean;
  /** Incremented by the parent when it needs to flush unsaved text, e.g. before
   * opening the handbook. Reuses the normal form submission/save action. */
  saveSignal?: number;
}

export function PlanEditor({
  eventId,
  consultantIndex,
  consultantName,
  placeholder,
  initialText,
  initialCompleted,
  showHeader = true,
  visible = true,
  saveSignal = 0,
}: PlanEditorProps) {
  const [value, setValue] = useState(initialText);
  const [baseline, setBaseline] = useState(initialText);
  const [checked, setChecked] = useState(initialCompleted);
  const [state, action, pending] = useActionState(savePlan, {} as FormState);
  const prev = useRef(state);
  const valueRef = useRef(value);
  valueRef.current = value;

  const [checkPending, startCheck] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const baselineRef = useRef(baseline);
  baselineRef.current = baseline;
  const completedRef = useRef(checked);
  completedRef.current = checked;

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

  // Adopt text saved from another device when the parent refreshes. Only when
  // there are no local edits, so we never clobber what the user is typing.
  useEffect(() => {
    if (initialText === baselineRef.current) return;
    if (valueRef.current !== baselineRef.current) return;
    baselineRef.current = initialText;
    setBaseline(initialText);
    setValue(initialText);
  }, [initialText]);

  useEffect(() => {
    if (initialCompleted === completedRef.current) return;
    completedRef.current = initialCompleted;
    setChecked(initialCompleted);
  }, [initialCompleted]);

  useEffect(() => {
    if (!visible) return;
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [value, visible]);

  const dirty = value !== baseline;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // The handbook button lives outside this form. When the parent asks for a
  // flush, submit the normal save action so the text is persisted before the
  // reader changes context.
  useEffect(() => {
    if (saveSignal === 0 || !dirtyRef.current) return;
    formRef.current?.requestSubmit();
  }, [saveSignal]);

  const onCheckedChange = (v: boolean) => {
    setChecked(v);
    startCheck(async () => {
      const res = await toggleCompleted(eventId, v, consultantIndex);
      if (res.error) toast.error(res.error);
    });
  };

  return (
    <form ref={formRef} action={action} className="min-w-0 space-y-3">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="consultantIndex" value={consultantIndex} />
      <input type="hidden" name="isCompleted" value={checked ? "1" : "0"} />

      {showHeader && (
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-magenta" />
          <span className="text-xs font-semibold text-muted-foreground">
            Planejamento{consultantName ? ` de ${consultantName}` : ""}
          </span>
        </div>
      )}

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
          "max-h-[320px] min-h-[140px] w-full min-w-0 resize-none overflow-y-auto rounded-2xl border border-border/70 bg-background px-4 py-3.5 text-[15px] leading-relaxed",
          "placeholder:text-muted-foreground/60",
          "focus-visible:border-brand-cyanStrong/50 focus-visible:ring-2 focus-visible:ring-brand-cyan/25 focus-visible:ring-offset-0",
          "transition-all duration-200"
        )}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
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

        <div className="ml-auto flex items-center gap-2">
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
