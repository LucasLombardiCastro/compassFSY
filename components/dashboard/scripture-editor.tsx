"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveScripture, type SaveScriptureState } from "@/app/actions/scripture";

interface ScriptureEditorProps {
  companyId: string;
  initialScripture: string;
}

export function ScriptureEditor({
  companyId,
  initialScripture,
}: ScriptureEditorProps) {
  const [value, setValue] = useState(initialScripture);
  const [state, action, pending] = useActionState(
    saveScripture,
    {} as SaveScriptureState
  );
  const prevState = useRef(state);

  useEffect(() => {
    if (state === prevState.current) return;
    prevState.current = state;
    if (state.success) toast.success(state.success);
    else if (state.error) toast.error(state.error);
  }, [state]);

  const dirty = value !== initialScripture;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="companyId" value={companyId} />
      <Textarea
        name="scripture"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Digite a escritura de referência da companhia..."
        className="min-h-[100px]"
      />
      <div className="flex items-center justify-between">
        {dirty && (
          <span className="text-xs text-muted-foreground">
            Alterações não salvas
          </span>
        )}
        <Button type="submit" size="touch" disabled={!dirty || pending}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
