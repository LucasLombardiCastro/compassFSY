"use server";

import { createClient } from "@supabase/supabase-js";

import { isGuestUser, requireAdmin } from "@/features/auth/session";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { clientEnv, getServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";

export async function triggerBackup(password: string): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  if (!password) return { error: "Informe sua senha de acesso." };

  // Reautentica o usuário (e-mail + senha) antes de gastar minutos do GitHub Actions.
  const admin = createAdminClient();
  const { data: userData, error: userError } =
    await admin.auth.admin.getUserById(staff.profileId);
  const email = userData?.user?.email;
  if (userError || !email) {
    return { error: "Não foi possível identificar sua conta." };
  }

  const auth = createClient(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    clientEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  const { error: signInError } = await auth.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) return { error: "Senha incorreta." };

  const token = getServerEnv().GITHUB_BACKUP_PAT;
  const repo = getServerEnv().GITHUB_BACKUP_REPO;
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
    // Log the technical detail server-side; return only a safe message.
    logger.error("backup dispatch failed", {
      status: response.status,
      detail: detail.slice(0, 500),
    });
    return {
      error: `Falha ao disparar o backup (HTTP ${response.status}).`,
    };
  }

  return {
    success:
      "Backup disparado! A conclusão é assíncrona — acompanhe em Actions no GitHub.",
  };
}
