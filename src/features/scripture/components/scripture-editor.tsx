"use client";

import { useReducedMotion } from "framer-motion";
import { BookOpen, Check, Pencil, X } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveScripture } from "@/features/scripture/actions";
import type { FormState } from "@/lib/action-result";

interface ScriptureEditorProps {
  companyId: string;
  initialScripture: string;
}

export function ScriptureEditor({
  companyId,
  initialScripture,
}: ScriptureEditorProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(initialScripture);
  const [state, action, pending] = useActionState(
    saveScripture,
    {} as FormState
  );
  const prev = useRef(state);
  const reduceMotion = useReducedMotion();
  const [typed, setTyped] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const scripture = initialScripture.trim();

  useEffect(() => {
    if (state === prev.current) return;
    prev.current = state;
    if (state.success) {
      toast.success(state.success);
      setEditing(false);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  // Type the company scripture in on the dashboard; reduced-motion users get
  // the full text straight away.
  useEffect(() => {
    if (editing) return;

    if (!scripture) {
      setTyped("");
      setIsTyping(false);
      return;
    }

    if (reduceMotion) {
      setTyped(scripture);
      setIsTyping(false);
      return;
    }

    const duration = 2000;
    const start = performance.now();
    setTyped("");
    setIsTyping(true);

    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const count = Math.ceil(scripture.length * progress);
      setTyped(scripture.slice(0, count));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setIsTyping(false);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [scripture, editing, reduceMotion]);

  if (editing) {
    return (
      <form action={action} className="mt-3 max-w-xl space-y-2">
        <input type="hidden" name="companyId" value={companyId} />
        <Textarea
          name="scripture"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Escreva a escritura da companhia..."
          className="min-h-[80px] resize-none bg-background/70"
        />
        <div className="flex items-center gap-2">
          <Button
            type="submit"
            size="sm"
            disabled={pending}
            className="gap-2 rounded-full"
          >
            {pending ? (
              <MiniTempleSpinner className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {pending ? "Salvando..." : "Salvar"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setValue(initialScripture);
              setEditing(false);
            }}
            className="rounded-full"
          >
            <X className="h-4 w-4" />
            Cancelar
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="group mt-3 flex max-w-xl items-start gap-2.5">
      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 -scale-x-100 text-muted-foreground" />
      <p className="text-[15px] italic leading-relaxed text-muted-foreground">
        {scripture ? (
          <>
            <span aria-hidden="true">
              “{typed}
              {isTyping && (
                <span className="ml-0.5 animate-pulse font-light">|</span>
              )}
              {!isTyping && "”"}
            </span>
            <span className="sr-only">{scripture}</span>
          </>
        ) : (
          <span className="text-muted-foreground/60">
            Adicione a escritura da companhia…
          </span>
        )}
      </p>
      <button
        type="button"
        onClick={() => {
          setValue(initialScripture);
          setEditing(true);
        }}
        className="shrink-0 rounded-full p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
        title="Editar escritura"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
