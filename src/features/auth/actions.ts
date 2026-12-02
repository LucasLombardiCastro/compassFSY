"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  changePasswordSchema,
  companyLoginSchema,
  leadershipLoginSchema,
} from "@/features/auth/schemas";
import { getSessionUser, isGuestUser } from "@/features/auth/session";
import {
  signCompanySession,
  signGuestSession,
} from "@/features/auth/session-token";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { COMPANY_COOKIE, GUEST_COOKIE } from "@/lib/types";

export async function loginCompany(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = companyLoginSchema.safeParse({
    companyId: formData.get("companyId"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { data: company } = await admin
    .from("companies")
    .select("id, name, password_hash")
    .eq("id", parsed.data.companyId)
    .single();

  if (!company) {
    return { error: "Credenciais inválidas" };
  }

  const valid = await bcrypt.compare(
    parsed.data.password,
    company.password_hash
  );
  if (!valid) {
    return { error: "Credenciais inválidas" };
  }

  // A company login replaces any previous Supabase Auth session so the app
  // always runs with a single, explicit session type.
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  const token = await signCompanySession({
    sub: company.id,
    companyName: company.name,
    role: "COMPANY",
  });

  const cookieStore = await cookies();
  cookieStore.delete(GUEST_COOKIE);
  cookieStore.delete(COMPANY_COOKIE);
  cookieStore.set(COMPANY_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  redirect("/dashboard");
}

export async function loginLeadership(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = leadershipLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: "Credenciais inválidas" };
  }

  const cookieStore = await cookies();
  cookieStore.delete(GUEST_COOKIE);
  cookieStore.delete(COMPANY_COOKIE);

  redirect("/dashboard");
}

// Allows a leadership member to replace their own Supabase Auth password. The
// current password is verified first, since `updateUser` alone does not require
// re-authentication.
export async function changePassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const session = await getSessionUser();
  if (session?.type !== "PROFILE") {
    return { error: "Acesso restrito à liderança." };
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return { error: "Sessão expirada. Entre novamente." };
  }

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });
  if (verifyError) {
    return { error: "Senha atual incorreta." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });
  if (error) {
    return { error: "Não foi possível alterar a senha. Tente novamente." };
  }

  return { success: "Senha alterada com sucesso!" };
}

// Opens the read-only demonstration. No credentials are required and no
// database access is granted: pages render mock data and every write action
// short-circuits while a guest session is active.
export async function loginAsGuest(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.delete(COMPANY_COOKIE);
  const token = await signGuestSession();
  cookieStore.set(GUEST_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  redirect("/dashboard?welcome=1");
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COMPANY_COOKIE);
  cookieStore.delete(GUEST_COOKIE);

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  redirect("/login");
}
