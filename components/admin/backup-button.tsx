"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { DatabaseBackup } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MiniTempleSpinner } from "@/components/brand-logos";
import { triggerBackup } from "@/app/admin/actions/trigger-backup";

const COOLDOWN_SECONDS = 60;

export function BackupButton() {
  const [pending, startTransition] = useTransition();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function handleClick() {
    if (pending || cooldown > 0) return;
    startTransition(async () => {
      const result = await triggerBackup();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.success ?? "Backup disparado!");
        setCooldown(COOLDOWN_SECONDS);
      }
    });
  }

  const disabled = pending || cooldown > 0;

  return (
    <Button
      variant="outline"
      onClick={handleClick}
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
  );
}
