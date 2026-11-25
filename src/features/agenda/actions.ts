"use server";

import { revalidatePath } from "next/cache";

import { dressCodeSchema } from "@/features/agenda/schemas";
import { isGuestUser, requireAdmin } from "@/features/auth/session";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

export async function saveDressCode(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const parsed = dressCodeSchema.safeParse({
    date: formData.get("date"),
    dressCode: formData.get("dressCode") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("event_day_settings").upsert(
    {
      date: parsed.data.date,
      dress_code: parsed.data.dressCode,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "date" }
  );
  if (error) return { error: "Não foi possível salvar a roupa do dia." };

  revalidatePath("/admin");
  revalidatePath("/agenda");
  return { success: "Roupa do dia atualizada!" };
}
