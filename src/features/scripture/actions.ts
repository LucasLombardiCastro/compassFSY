"use server";

import { revalidatePath } from "next/cache";

import { getSessionUser, requireCompany } from "@/features/auth/session";
import { saveScriptureSchema } from "@/features/scripture/schemas";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

export interface SaveScriptureState {
  error?: string;
  success?: string;
}

export async function saveScripture(
  _prev: SaveScriptureState,
  formData: FormData
): Promise<SaveScriptureState> {
  const user = await getSessionUser();
  if (user?.type === "GUEST") return { success: GUEST_MODE_MESSAGE };

  const company = await requireCompany();
  if (!company) return { error: "Acesso restrito às companhias." };

  const parsed = saveScriptureSchema.safeParse({
    companyId: formData.get("companyId"),
    scripture: formData.get("scripture"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  if (parsed.data.companyId !== company.companyId) {
    return { error: "Acesso negado." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("companies")
    .update({ scripture: parsed.data.scripture })
    .eq("id", company.companyId);

  if (error) return { error: "Não foi possível salvar a escritura." };

  revalidatePath("/dashboard");
  return { success: "Escritura salva com sucesso!" };
}
