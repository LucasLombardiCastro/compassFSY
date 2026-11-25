"use client";

import { KeyRound } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword } from "@/features/auth/actions";
import type { FormState } from "@/lib/action-result";

export function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    changePassword,
    {} as FormState
  );
  const formRef = useRef<HTMLFormElement>(null);
  const previous = useRef(state);

  useEffect(() => {
    if (state === previous.current) return;
    previous.current = state;
    if (state.success) {
      toast.success(state.success);
      formRef.current?.reset();
      setOpen(false);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <>
      <div className="flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setOpen(true)}
          className="gap-1.5 rounded-full text-muted-foreground"
        >
          <KeyRound className="h-3.5 w-3.5" />
          Alterar senha
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Alterar senha</DialogTitle>
            <DialogDescription>
              Troque a senha usada para entrar no Compass FSY. A nova senha
              precisa ter pelo menos 8 caracteres.
            </DialogDescription>
          </DialogHeader>

          <form ref={formRef} action={action} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Senha atual</Label>
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nova senha</Label>
                <Input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={pending} className="rounded-full">
                {pending ? "Alterando..." : "Salvar nova senha"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
