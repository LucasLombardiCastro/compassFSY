import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AppShell } from "@/components/app-shell";
import { AdminPanel } from "@/components/admin/admin-panel";
import { toDatetimeLocal } from "@/lib/utils";
import type { Company, FsyEvent, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export interface AdminCompany {
  id: string;
  name: string;
  assistant_coordinator_male_id: string | null;
  assistant_coordinator_female_id: string | null;
  consultants: string[];
}

export interface AdminEvent {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  startLocal: string;
  endLocal: string;
  location: string;
  color_code: string;
  target_roles: string[];
  is_separated: boolean;
}

export default async function AdminPage() {
  const staff = await requireStaff();
  if (!staff) redirect("/dashboard");

  const admin = createAdminClient();

  const [companiesRes, consultantsRes, eventsRes, profilesRes] =
    await Promise.all([
      admin.from("companies").select("*").order("name"),
      admin.from("company_consultants").select("*").order("created_at"),
      admin.from("events").select("*").order("start_time"),
      admin.from("profiles").select("*").order("full_name"),
    ]);

  const companies = (companiesRes.data ?? []) as Company[];
  const consultants = consultantsRes.data ?? [];
  const events = (eventsRes.data ?? []) as FsyEvent[];
  const profiles = (profilesRes.data ?? []) as Profile[];

  const adminCompanies: AdminCompany[] = companies.map((c) => ({
    id: c.id,
    name: c.name,
    assistant_coordinator_male_id: c.assistant_coordinator_male_id,
    assistant_coordinator_female_id: c.assistant_coordinator_female_id,
    consultants: consultants
      .filter((x) => x.company_id === c.id)
      .map((x) => x.consultant_name),
  }));

  const adminEvents: AdminEvent[] = events.map((e) => ({
    id: e.id,
    title: e.title,
    start_time: e.start_time,
    end_time: e.end_time,
    startLocal: toDatetimeLocal(e.start_time),
    endLocal: toDatetimeLocal(e.end_time),
    location: e.location,
    color_code: e.color_code,
    target_roles: e.target_roles,
    is_separated: e.is_separated,
  }));

  const coordinators = profiles.filter(
    (p) => p.role === "ASSISTANT_COORDINATOR" || p.role === "STAFF"
  );

  return (
    <AppShell>
      <AdminPanel
        companies={adminCompanies}
        events={adminEvents}
        coordinators={coordinators.map((c) => ({
          id: c.id,
          full_name: c.full_name,
          role: c.role,
        }))}
      />
    </AppShell>
  );
}
