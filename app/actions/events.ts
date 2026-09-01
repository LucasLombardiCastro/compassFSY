"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { eventUpsertSchema } from "@/lib/validations";
import { localToIso } from "@/lib/utils";

export interface EventActionState {
  error?: string;
  success?: string;
}

export async function upsertEvent(
  _prev: EventActionState,
  formData: FormData
): Promise<EventActionState> {
  const staff = await requireStaff();
  if (!staff) return { error: "Acesso restrito à Staff." };

  const targetRoles = formData
    .getAll("targetRoles")
    .map((v) => String(v))
    .filter((v) => ["STAFF", "ASSISTANT_COORDINATOR", "COMPANY"].includes(v));

  const parsed = eventUpsertSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    location: formData.get("location"),
    colorCode: formData.get("colorCode") || "#3B82F6",
    targetRoles,
    isSeparated: formData.get("isSeparated") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { id, ...data } = parsed.data;

  const payload = {
    title: data.title,
    start_time: localToIso(data.startTime),
    end_time: localToIso(data.endTime),
    location: data.location,
    color_code: data.colorCode,
    target_roles: data.targetRoles,
    is_separated: data.isSeparated,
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

export async function deleteEvent(id: string): Promise<EventActionState> {
  const staff = await requireStaff();
  if (!staff) return { error: "Acesso restrito à Staff." };

  const admin = createAdminClient();
  const { error } = await admin.from("events").delete().eq("id", id);
  if (error) return { error: "Não foi possível excluir o evento." };

  revalidatePath("/admin");
  revalidatePath("/agenda");
  revalidatePath("/dashboard");
  return { success: "Evento excluído!" };
}
