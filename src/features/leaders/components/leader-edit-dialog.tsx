"use client";

import { Pencil } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateLeader } from "@/features/leaders/actions";
import type { FormState } from "@/lib/action-result";
import { PROFILE_ROLES } from "@/lib/constants";

interface LeaderEditDialogProps {
  leader: { id: string; full_name: string; role: string };
}

export function LeaderEditDialog({ leader }: LeaderEditDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    updateLeader,
    {} as FormState
  );
  const prev = useRef(state);

  useEffect(() => {
    if (state === prev.current) return;
    prev.current = state;
    if (state.success) {
      toast.success(state.success);
      setOpen(false);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
          title="Editar líder"
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display">Editar líder</DialogTitle>
        </DialogHeader>

        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={leader.id} />

          <div className="space-y-2">
            <Label htmlFor="editFullName">Nome completo</Label>
            <Input
              id="editFullName"
              name="fullName"
              defaultValue={leader.full_name}
              placeholder="Ex.: João da Silva"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="editRole">Papel</Label>
            <select
              id="editRole"
              name="role"
              defaultValue={leader.role}
              className="flex h-10 w-full rounded-xl border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {PROFILE_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="editPassword">
              Nova senha{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </Label>
            <Input
              id="editPassword"
              name="password"
              type="password"
              placeholder="Deixe vazio para manter"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending} className="gap-2">
              {pending && <MiniTempleSpinner className="h-4 w-4" />}
              {pending ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
