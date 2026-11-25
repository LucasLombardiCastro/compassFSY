"use server";

import { revalidatePath } from "next/cache";

import { getSessionUser } from "@/features/auth/session";
import {
  savePlanSchema,
  toggleCompletedSchema,
} from "@/features/planning/schemas";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import type { TargetRole } from "@/lib/types";

const roleToTarget: Record<string, TargetRole> = {
  COMPANY: "CONSULTANTS",
  DIRECTOR: "DIRECTOR",
  COORDINATOR: "COORDINATOR",
  ASSISTANT_COORDINATOR: "ASSISTANT_COORDINATOR",
};

export async function savePlan(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };
  if (user.type === "GUEST") return { success: GUEST_MODE_MESSAGE };

  const parsed = savePlanSchema.safeParse({
    eventId: formData.get("eventId"),
    consultantIndex: formData.get("consultantIndex"),
    planningText: formData.get("planningText"),
    isCompleted: formData.get("isCompleted"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();

  const { data: event } = await admin
    .from("events")
    .select("target_roles")
    .eq("id", parsed.data.eventId)
    .single();

  if (!event) return { error: "Atividade não encontrada" };

  const expectedRole = user.type === "PROFILE" ? user.role : "COMPANY";
  if (!event.target_roles.includes(roleToTarget[expectedRole])) {
    return { error: "Você não tem permissão para planejar esta atividade" };
  }

  const companyId = user.type === "COMPANY" ? user.companyId : null;
  const profileId = user.type === "PROFILE" ? user.profileId : null;
  const consultantIndex =
    user.type === "COMPANY" ? parsed.data.consultantIndex : 0;

  const { error } = await admin.rpc("save_activity_plan", {
    p_event_id: parsed.data.eventId,
    p_company_id: companyId,
    p_profile_id: profileId,
    p_consultant_index: consultantIndex,
    p_planning_text: parsed.data.planningText,
    p_is_completed: parsed.data.isCompleted === "1",
  });

  if (error) {
    return { error: "Não foi possível salvar. Tente novamente." };
  }

  revalidatePath("/agenda");
  revalidatePath("/dashboard");
  return { success: "Planejamento salvo com sucesso!" };
}

export async function toggleCompleted(
  eventId: string,
  isCompleted: boolean,
  consultantIndex = 0
): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };
  if (user.type === "GUEST") return { success: GUEST_MODE_MESSAGE };

  const parsed = toggleCompletedSchema.safeParse({
    eventId,
    isCompleted,
    consultantIndex,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();

  const { data: event } = await admin
    .from("events")
    .select("target_roles")
    .eq("id", parsed.data.eventId)
    .single();

  if (!event) return { error: "Atividade não encontrada" };

  const expectedRole = user.type === "PROFILE" ? user.role : "COMPANY";
  if (!event.target_roles.includes(roleToTarget[expectedRole])) {
    return { error: "Você não tem permissão para planejar esta atividade" };
  }

  const companyId = user.type === "COMPANY" ? user.companyId : null;
  const profileId = user.type === "PROFILE" ? user.profileId : null;

  const { error } = await admin.rpc("toggle_activity_completed", {
    p_event_id: parsed.data.eventId,
    p_company_id: companyId,
    p_profile_id: profileId,
    p_consultant_index:
      user.type === "COMPANY" ? parsed.data.consultantIndex : 0,
    p_is_completed: parsed.data.isCompleted,
  });

  if (error) {
    return { error: "Não foi possível atualizar o status." };
  }

  revalidatePath("/agenda");
  revalidatePath("/dashboard");
  return { success: "Status atualizado!" };
}
