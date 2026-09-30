import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminPanel } from "@/features/admin/components/admin-panel";
import { getSessionUser, requireAdmin } from "@/features/auth/session";
import {
  guestCompanies,
  guestConsultants,
  guestEvents,
  guestProfiles,
} from "@/features/guest/guest-data";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Company, FsyEvent, Profile } from "@/lib/types";
import { toDatetimeLocal } from "@/lib/utils";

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
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  color_code: string;
  target_roles: string[];
  is_separated: boolean;
  requires_planning: boolean;
}

export interface AdminCoordinator {
  id: string;
  full_name: string;
  role: string;
}

export const metadata: Metadata = { title: "Administração" };

export default async function AdminPage() {
  const user = await getSessionUser();
  const isGuest = user?.type === "GUEST";
  const adminUser = await requireAdmin();
  if (!adminUser && !isGuest) redirect("/dashboard");

  let companies: Company[];
  let consultants: { company_id: string; consultant_name: string }[];
  let events: FsyEvent[];
  let profiles: Profile[];

  if (isGuest) {
    companies = guestCompanies();
    consultants = guestConsultants();
    events = guestEvents();
    profiles = guestProfiles();
  } else {
    const admin = createAdminClient();

    const [companiesRes, consultantsRes, eventsRes, profilesRes] =
      await Promise.all([
        admin.from("companies").select("*").order("name"),
        admin.from("company_consultants").select("*").order("created_at"),
        admin.from("events").select("*").order("start_time"),
        admin.from("profiles").select("*").order("full_name"),
      ]);

    companies = (companiesRes.data ?? []) as Company[];
    consultants = consultantsRes.data ?? [];
    events = (eventsRes.data ?? []) as FsyEvent[];
    profiles = (profilesRes.data ?? []) as Profile[];
  }

  const adminCompanies: AdminCompany[] = companies.map((c) => ({
    id: c.id,
    name: c.name,
    assistant_coordinator_male_id: c.assistant_coordinator_male_id,
    assistant_coordinator_female_id: c.assistant_coordinator_female_id,
    consultants: consultants
      .filter((x) => x.company_id === c.id)
      .map((x) => x.consultant_name),
  }));

  const adminEvents: AdminEvent[] = events.map((e) => {
    const startLocal = toDatetimeLocal(e.start_time);
    const endLocal = toDatetimeLocal(e.end_time);
    return {
      id: e.id,
      title: e.title,
      start_time: e.start_time,
      end_time: e.end_time,
      date: startLocal.slice(0, 10),
      startTime: startLocal.slice(11, 16),
      endTime: endLocal.slice(11, 16),
      location: e.location,
      color_code: e.color_code,
      target_roles: e.target_roles,
      is_separated: e.is_separated,
      requires_planning: e.requires_planning,
    };
  });

  const coordinators: AdminCoordinator[] = profiles
    .filter(
      (p) =>
        p.role === "ASSISTANT_COORDINATOR" ||
        p.role === "COORDINATOR" ||
        p.role === "DIRECTOR"
    )
    .map((p) => ({ id: p.id, full_name: p.full_name, role: p.role }));

  const assistantCoordinators = coordinators.filter(
    (c) => c.role === "ASSISTANT_COORDINATOR"
  );

  return (
    <>
      <AdminPanel
        companies={adminCompanies}
        events={adminEvents}
        coordinators={coordinators}
        assistantCoordinators={assistantCoordinators}
      />
    </>
  );
}
