import { cookies } from "next/headers";
import { COMPANY_COOKIE, type ProfileRole, type SessionUser } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyCompanySession } from "@/lib/session";

export { signCompanySession, verifyCompanySession } from "@/lib/session";

async function getCompanyUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COMPANY_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifyCompanySession(token);
  if (!payload) return null;

  return {
    type: "COMPANY",
    companyId: payload.sub,
    companyName: payload.companyName,
  };
}

async function getProfileUser(): Promise<SessionUser | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .single();

  return {
    type: "PROFILE",
    profileId: user.id,
    fullName: profile?.full_name ?? user.email ?? "",
    role: (profile?.role ?? "ASSISTANT_COORDINATOR") as ProfileRole,
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const company = await getCompanyUser();
  if (company) return company;
  return getProfileUser();
}

export async function requireAdmin(): Promise<{
  type: "PROFILE";
  profileId: string;
  fullName: string;
  role: "DIRECTOR" | "COORDINATOR";
} | null> {
  const user = await getSessionUser();
  if (
    user?.type === "PROFILE" &&
    (user.role === "DIRECTOR" || user.role === "COORDINATOR")
  ) {
    return {
      type: "PROFILE",
      profileId: user.profileId,
      fullName: user.fullName,
      role: user.role,
    };
  }
  return null;
}

export function isAdminRole(role: ProfileRole) {
  return role === "DIRECTOR" || role === "COORDINATOR";
}

export async function requireCompany(): Promise<{
  type: "COMPANY";
  companyId: string;
  companyName: string;
} | null> {
  const user = await getSessionUser();
  if (user?.type === "COMPANY") return user;
  return null;
}

export async function clearCompanySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COMPANY_COOKIE);
}
