"use server";

import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { COMPANY_COOKIE } from "@/lib/types";
import { signCompanySession } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { companyLoginSchema, leadershipLoginSchema } from "@/lib/validations";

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

  const valid = await bcrypt.compare(parsed.data.password, company.password_hash);
  if (!valid) {
    return { error: "Senha incorreta" };
  }

  const token = await signCompanySession({
    sub: company.id,
    companyName: company.name,
    role: "COMPANY",
  });

  const cookieStore = await cookies();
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

  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COMPANY_COOKIE);

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  redirect("/login");
}
