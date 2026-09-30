"use client";

import { DatabaseBackup, Lock } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { triggerBackup } from "@/app/admin/actions/trigger-backup";
import { MiniTempleSpinner } from "@/components/brand-logos";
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

const COOLDOWN_SECONDS = 60;

export function BackupButton() {
  const [pending, startTransition] = useTransition();
  const [cooldown, setCooldown] = useState(0);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function handleConfirm(event: React.FormEvent) {
    event.preventDefault();
    if (pending || !password) return;
    setError(null);
    startTransition(async () => {
      const result = await triggerBackup(password);
      if (result.error) {
        setError(result.error);
        toast.error(result.error);
      } else {
        toast.success(result.success ?? "Backup disparado!");
        setPassword("");
        setOpen(false);
        setCooldown(COOLDOWN_SECONDS);
      }
    });
  }

  const disabled = pending || cooldown > 0;

  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        disabled={disabled}
        className="gap-2 rounded-full"
      >
        {pending ? (
          <MiniTempleSpinner className="h-4 w-4" />
        ) : (
          <DatabaseBackup className="h-4 w-4" />
        )}
        {cooldown > 0 ? `Aguarde ${cooldown}s` : "Executar backup agora"}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (pending) return;
          setOpen(v);
          if (!v) {
            setPassword("");
            setError(null);
          }
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              <Lock className="h-4 w-4 text-brand-magenta" />
              Confirmar backup
            </DialogTitle>
            <DialogDescription>
              Confirme sua senha de acesso para disparar o backup do banco.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirm} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="backup-password">Senha da sua conta</Label>
              <Input
                id="backup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                className="h-11"
                autoFocus
                required
              />
            </div>

            {error && (
              <p className="text-sm font-medium text-destructive">{error}</p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={pending || !password}
                className="gap-2"
              >
                {pending && <MiniTempleSpinner className="h-4 w-4" />}
                Confirmar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
