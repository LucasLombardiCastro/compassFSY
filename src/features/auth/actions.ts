"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  companyLoginSchema,
  leadershipLoginSchema,
} from "@/features/auth/schemas";
import {
  signCompanySession,
  signGuestSession,
} from "@/features/auth/session-token";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { COMPANY_COOKIE, GUEST_COOKIE } from "@/lib/types";

export interface ActionState {
  error?: string;
  success?: string;
}

export async function loginCompany(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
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
    return { error: "Companhia não encontrada" };
  }

  const valid = await bcrypt.compare(
    parsed.data.password,
    company.password_hash
  );
  if (!valid) {
    return { error: "Senha incorreta" };
  }

  const token = await signCompanySession({
    sub: company.id,
    companyName: company.name,
    role: "COMPANY",
  });

  const cookieStore = await cookies();
  cookieStore.delete(GUEST_COOKIE);
  cookieStore.set(COMPANY_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });

  redirect("/dashboard");
}

export async function loginLeadership(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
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

  redirect("/dashboard");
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
