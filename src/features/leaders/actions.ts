"use server";

import { revalidatePath } from "next/cache";

import { isGuestUser, requireAdmin } from "@/features/auth/session";
import {
  leaderCreateSchema,
  leaderUpdateSchema,
} from "@/features/leaders/schemas";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

export interface LeaderActionState {
  error?: string;
  success?: string;
}

export async function createLeader(
  _prev: LeaderActionState,
  formData: FormData
): Promise<LeaderActionState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const adminUser = await requireAdmin();
  if (!adminUser) return { error: "Acesso restrito aos admins." };

  const parsed = leaderCreateSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();

  const {
    data: { user },
    error,
  } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.fullName,
      role: parsed.data.role,
    },
  });

  if (error || !user) {
    if (/already|exist|duplicate/i.test(error?.message ?? "")) {
      return { error: "Já existe um usuário com este e-mail." };
    }
    return { error: "Não foi possível criar o líder." };
  }

  // Garante que o perfil (papel) foi gravado corretamente.
  await admin.from("profiles").upsert(
    {
      id: user.id,
      full_name: parsed.data.fullName,
      role: parsed.data.role,
    },
    { onConflict: "id" }
  );

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: "Líder criado com sucesso!" };
}

export async function updateLeader(
  _prev: LeaderActionState,
  formData: FormData
): Promise<LeaderActionState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const adminUser = await requireAdmin();
  if (!adminUser) return { error: "Acesso restrito aos admins." };

  const rawPassword = formData.get("password");
  const parsed = leaderUpdateSchema.safeParse({
    id: formData.get("id"),
    fullName: formData.get("fullName"),
    role: formData.get("role"),
    password:
      typeof rawPassword === "string" && rawPassword.trim()
        ? rawPassword
        : undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { id, fullName, role, password } = parsed.data;

  const { error: profileError } = await admin
    .from("profiles")
    .update({ full_name: fullName, role })
    .eq("id", id);
  if (profileError) {
    return { error: "Não foi possível atualizar o líder." };
  }

  const authPayload: {
    user_metadata: { full_name: string; role: string };
    password?: string;
  } = {
    user_metadata: { full_name: fullName, role },
  };
  if (password) authPayload.password = password;

  const { error: authError } = await admin.auth.admin.updateUserById(
    id,
    authPayload
  );
  if (authError) {
    return { error: "Não foi possível atualizar o acesso do líder." };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/agenda");
  return { success: "Líder atualizado com sucesso!" };
}
