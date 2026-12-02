"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isGuestUser, requireAdmin } from "@/features/auth/session";
import { companyUpsertSchema } from "@/features/companies/schemas";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

export async function upsertCompany(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const submittedConsultantIds = formData
    .getAll("consultantIds")
    .map((value) => String(value));

  const parsed = companyUpsertSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    password: formData.get("password") || undefined,
    consultantIds: submittedConsultantIds,
    assistantCoordinatorMaleId:
      formData.get("assistantCoordinatorMaleId") || null,
    assistantCoordinatorFemaleId:
      formData.get("assistantCoordinatorFemaleId") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { id, password, consultantIds, ...companyData } = parsed.data;

  let companyId: string;

  if (id) {
    const update: Record<string, unknown> = {
      name: companyData.name,
      assistant_coordinator_male_id: companyData.assistantCoordinatorMaleId,
      assistant_coordinator_female_id: companyData.assistantCoordinatorFemaleId,
    };
    if (password) {
      update.password_hash = await bcrypt.hash(password, 12);
    }

    const { error } = await admin.from("companies").update(update).eq("id", id);
    if (error) {
      if (error.code === "23505")
        return { error: "Já existe uma companhia com este nome." };
      return { error: "Não foi possível atualizar a companhia." };
    }
    companyId = id;
  } else {
    if (!password) return { error: "Informe uma senha para a companhia." };
    const { data: created, error } = await admin
      .from("companies")
      .insert({
        name: companyData.name,
        password_hash: await bcrypt.hash(password, 12),
        assistant_coordinator_male_id: companyData.assistantCoordinatorMaleId,
        assistant_coordinator_female_id:
          companyData.assistantCoordinatorFemaleId,
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505")
        return { error: "Já existe uma companhia com este nome." };
      return { error: "Não foi possível criar a companhia." };
    }
    companyId = created.id;
  }

  const { data: currentAssignments } = await admin
    .from("company_consultants")
    .select("id")
    .eq("company_id", companyId);

  const removedIds = (currentAssignments ?? [])
    .map((row) => row.id)
    .filter((consultantId) => !consultantIds.includes(consultantId));

  if (removedIds.length > 0) {
    await admin
      .from("company_consultants")
      .update({ company_id: null })
      .in("id", removedIds);
  }

  if (consultantIds.length > 0) {
    await admin
      .from("company_consultants")
      .update({ company_id: companyId })
      .in("id", consultantIds);
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: id ? "Companhia atualizada!" : "Companhia criada!" };
}

export async function deleteCompany(id: string): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  if (!z.string().uuid().safeParse(id).success) {
    return { error: "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("companies").delete().eq("id", id);
  if (error) return { error: "Não foi possível excluir a companhia." };

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: "Companhia excluída!" };
}
