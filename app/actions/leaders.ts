"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { leaderCreateSchema } from "@/lib/validations";

export interface LeaderActionState {
  error?: string;
  success?: string;
}

export async function createLeader(
  _prev: LeaderActionState,
  formData: FormData
): Promise<LeaderActionState> {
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
