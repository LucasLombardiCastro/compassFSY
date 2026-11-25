"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isGuestUser, requireAdmin } from "@/features/auth/session";
import {
  buildConsultantCode,
  splitConsultantName,
} from "@/features/consultants/code";
import {
  consultantAssignmentSchema,
  consultantUpsertSchema,
} from "@/features/consultants/schemas";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

function revalidateConsultants() {
  revalidatePath("/admin");
  revalidatePath("/agenda");
  revalidatePath("/dashboard");
}

export async function upsertConsultant(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const parsed = consultantUpsertSchema.safeParse({
    id: formData.get("id") || undefined,
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    age: formData.get("age"),
    sex: formData.get("sex"),
    whatsapp: formData.get("whatsapp"),
    companyId: formData.get("companyId") || null,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { data: existing, error: existingError } = await admin
    .from("company_consultants")
    .select("id, code, first_name, last_name, consultant_name");
  if (existingError) {
    return { error: "Não foi possível consultar os consultores." };
  }

  const { id, firstName, lastName, age, sex, whatsapp, companyId } =
    parsed.data;

  // Include codes that still need to be derived from legacy rows so the new
  // code never collides with a value the admin page is already showing.
  const usedCodes = new Set<string>();
  let currentCode: string | undefined;
  for (const row of existing ?? []) {
    if (row.id === id) {
      if (row.code) {
        currentCode = row.code;
        usedCodes.add(row.code);
      }
      continue;
    }

    const fallback = splitConsultantName(row.consultant_name);
    const rowCode =
      row.code ??
      buildConsultantCode(
        row.first_name?.trim() || fallback.firstName,
        row.last_name?.trim() || fallback.lastName,
        usedCodes
      );
    usedCodes.add(rowCode);
  }

  const code =
    currentCode ?? buildConsultantCode(firstName, lastName, usedCodes);

  const payload = {
    code,
    first_name: firstName,
    last_name: lastName,
    consultant_name: `${firstName} ${lastName}`.trim(),
    age,
    sex,
    whatsapp,
    company_id: companyId ?? null,
  };

  if (id) {
    const { error } = await admin
      .from("company_consultants")
      .update(payload)
      .eq("id", id);
    if (error) return { error: "Não foi possível atualizar o consultor." };
  } else {
    const { error } = await admin.from("company_consultants").insert(payload);
    if (error) return { error: "Não foi possível cadastrar o consultor." };
  }

  revalidateConsultants();
  return { success: id ? "Consultor atualizado!" : "Consultor cadastrado!" };
}

export async function deleteConsultant(id: string): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  if (!z.string().uuid().safeParse(id).success) {
    return { error: "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("company_consultants")
    .delete()
    .eq("id", id);
  if (error) return { error: "Não foi possível excluir o consultor." };

  revalidateConsultants();
  return { success: "Consultor excluído!" };
}

export async function assignConsultant(
  consultantId: string,
  companyId: string | null
): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const parsed = consultantAssignmentSchema.safeParse({
    consultantId,
    companyId,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();

  if (parsed.data.companyId) {
    const { data: company } = await admin
      .from("companies")
      .select("id")
      .eq("id", parsed.data.companyId)
      .maybeSingle();
    if (!company) return { error: "Companhia não encontrada." };
  }

  const { data: updated, error } = await admin
    .from("company_consultants")
    .update({ company_id: parsed.data.companyId })
    .eq("id", parsed.data.consultantId)
    .select("id");
  if (error) return { error: "Não foi possível atualizar a designação." };
  if (!updated || updated.length === 0) {
    return { error: "Consultor não encontrado." };
  }

  revalidateConsultants();
  return {
    success: parsed.data.companyId
      ? "Consultor designado!"
      : "Consultor movido para sem designação.",
  };
}
