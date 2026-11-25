"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isGuestUser, requireAdmin } from "@/features/auth/session";
import { eventUpsertSchema } from "@/features/events/schemas";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { localToIso } from "@/lib/utils";

export async function upsertEvent(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const targetRoles = formData
    .getAll("targetRoles")
    .map((v) => String(v))
    .filter((v) =>
      [
        "CONSULTANTS",
        "ASSISTANT_COORDINATOR",
        "COORDINATOR",
        "DIRECTOR",
      ].includes(v)
    );

  const parsed = eventUpsertSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    date: formData.get("date"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    location: formData.get("location"),
    colorCode: formData.get("colorCode") || "#7DE3F4",
    targetRoles,
    isSeparated: formData.get("activityType") === "SEPARATED",
    requiresPlanning: formData.get("activityType") !== "NONE",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { id, ...data } = parsed.data;

  const payload = {
    title: data.title,
    start_time: localToIso(`${data.date}T${data.startTime}`),
    end_time: localToIso(`${data.date}T${data.endTime}`),
    location: data.location,
    color_code: data.colorCode,
    target_roles: data.targetRoles,
    is_separated: data.isSeparated,
    requires_planning: data.requiresPlanning,
  };

  if (id) {
    const { error } = await admin.from("events").update(payload).eq("id", id);
    if (error) return { error: "Não foi possível atualizar o evento." };
  } else {
    const { error } = await admin.from("events").insert(payload);
    if (error) return { error: "Não foi possível criar o evento." };
  }

  revalidatePath("/admin");
  revalidatePath("/agenda");
  revalidatePath("/dashboard");
  return { success: id ? "Evento atualizado!" : "Evento criado!" };
}

export async function deleteEvent(id: string): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  if (!z.string().uuid().safeParse(id).success) {
    return { error: "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("events").delete().eq("id", id);
  if (error) return { error: "Não foi possível excluir o evento." };

  revalidatePath("/admin");
  revalidatePath("/agenda");
  revalidatePath("/dashboard");
  return { success: "Evento excluído!" };
}
