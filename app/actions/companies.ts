"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

import { isGuestUser, requireAdmin } from "@/lib/auth";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  assignCoordinatorSchema,
  companyUpsertSchema,
} from "@/lib/validations";

export interface CompanyActionState {
  error?: string;
  success?: string;
}

export async function upsertCompany(
  _prev: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const consultantNames = formData
    .getAll("consultantNames")
    .map((v) => String(v).trim())
    .filter(Boolean);

  const parsed = companyUpsertSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    password: formData.get("password") || undefined,
    consultantNames,
    assistantCoordinatorMaleId:
      formData.get("assistantCoordinatorMaleId") || null,
    assistantCoordinatorFemaleId:
      formData.get("assistantCoordinatorFemaleId") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { id, password, ...companyData } = parsed.data;

  let companyId: string;

  if (id) {
    const update: Record<string, unknown> = {
      name: companyData.name,
      assistant_coordinator_male_id: companyData.assistantCoordinatorMaleId,
      assistant_coordinator_female_id: companyData.assistantCoordinatorFemaleId,
    };
    if (password) {
      update.password_hash = await bcrypt.hash(password, 10);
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
        password_hash: await bcrypt.hash(password, 10),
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

  await admin.from("company_consultants").delete().eq("company_id", companyId);
  if (consultantNames.length > 0) {
    await admin.from("company_consultants").insert(
      consultantNames.map((name) => ({
        company_id: companyId,
        consultant_name: name,
      }))
    );
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: id ? "Companhia atualizada!" : "Companhia criada!" };
}

export async function updateConsultants(
  _prev: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const companyId = String(formData.get("companyId") ?? "");
  const names = formData
    .getAll("consultantNames")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!companyId || names.length === 0) {
    return { error: "Informe ao menos um nome de consultor." };
  }

  const admin = createAdminClient();
  await admin.from("company_consultants").delete().eq("company_id", companyId);
  const { error } = await admin
    .from("company_consultants")
    .insert(
      names.map((name) => ({ company_id: companyId, consultant_name: name }))
    );

  if (error) return { error: "Não foi possível salvar os consultores." };

  revalidatePath("/admin");
  return { success: "Consultores atualizados!" };
}

export async function deleteCompany(id: string): Promise<CompanyActionState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const admin = createAdminClient();
  const { error } = await admin.from("companies").delete().eq("id", id);
  if (error) return { error: "Não foi possível excluir a companhia." };

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: "Companhia excluída!" };
}

export async function assignCoordinator(
  _prev: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const parsed = assignCoordinatorSchema.safeParse({
    companyId: formData.get("companyId"),
    assistantCoordinatorMaleId:
      formData.get("assistantCoordinatorMaleId") || null,
    assistantCoordinatorFemaleId:
      formData.get("assistantCoordinatorFemaleId") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("companies")
    .update({
      assistant_coordinator_male_id: parsed.data.assistantCoordinatorMaleId,
      assistant_coordinator_female_id: parsed.data.assistantCoordinatorFemaleId,
    })
    .eq("id", parsed.data.companyId);

  if (error) return { error: "Não foi possível atribuir os coordenadores." };

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: "Coordenadores atribuídos!" };
}
