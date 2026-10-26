"use client";

import { Pencil, Shirt } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveDressCode } from "@/features/agenda/actions";
import type { FormState } from "@/lib/action-result";
import { formatDateLong } from "@/lib/utils";

interface DressCodeEditorProps {
  date: string;
  dressCode: string;
}

export function DressCodeEditor({ date, dressCode }: DressCodeEditorProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card className="shadow-soft border-border/60">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-cyan/20 text-brand-cyanStrong">
              <Shirt className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Roupa · {formatDateLong(`${date}T12:00:00`)}
              </p>
              <p className="truncate font-medium">
                {dressCode || "Não definida"}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 rounded-full"
            onClick={() => setOpen(true)}
          >
            <Pencil className="h-4 w-4" />
            Editar
          </Button>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Roupa do dia</DialogTitle>
            <DialogDescription>
              {formatDateLong(`${date}T12:00:00`)}
            </DialogDescription>
          </DialogHeader>
          <DressCodeForm
            key={date}
            date={date}
            dressCode={dressCode}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function DressCodeForm({
  date,
  dressCode,
  onClose,
}: {
  date: string;
  dressCode: string;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState(
    saveDressCode,
    {} as FormState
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
      <input type="hidden" name="date" value={date} />
      <div className="space-y-2">
        <Label htmlFor="dressCode">Roupa</Label>
        <Input
          id="dressCode"
          name="dressCode"
          defaultValue={dressCode}
          placeholder="Ex.: Camiseta de Equipe FSY"
          autoFocus
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="gap-2">
          {pending && <MiniTempleSpinner className="h-4 w-4" />}
          Salvar
        </Button>
      </div>
    </form>
  );
}
