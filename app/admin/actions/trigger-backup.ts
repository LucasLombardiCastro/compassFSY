"use server";

import { requireAdmin } from "@/lib/auth";

export interface TriggerBackupState {
  error?: string;
  success?: string;
}

export async function triggerBackup(): Promise<TriggerBackupState> {
  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const token = process.env.GITHUB_BACKUP_PAT;
  const repo = process.env.GITHUB_BACKUP_REPO;
  if (!token || !repo) {
    return {
      error:
        "Backup não configurado: defina GITHUB_BACKUP_PAT e GITHUB_BACKUP_REPO no servidor.",
    };
  }

  const response = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/backup.yml/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref: "main" }),
      cache: "no-store",
    }
  );

  if (response.status !== 204) {
    const detail = await response.text().catch(() => "");
    return {
      error: `Falha ao disparar o backup (HTTP ${response.status})${
        detail ? `: ${detail.slice(0, 200)}` : ""
      }`,
    };
  }

  return {
    success:
      "Backup disparado! A conclusão é assíncrona — acompanhe em Actions no GitHub.",
  };
}
