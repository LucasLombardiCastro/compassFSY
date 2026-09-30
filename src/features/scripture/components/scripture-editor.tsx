"use client";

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
        {initialScripture.trim() ? (
          <>“{initialScripture}”</>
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
