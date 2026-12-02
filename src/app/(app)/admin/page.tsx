import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminPanel } from "@/features/admin/components/admin-panel";
import type {
  AdminCompany,
  AdminConsultant,
  AdminCoordinator,
  AdminEvent,
} from "@/features/admin/types";
import { buildDressCodeMap } from "@/features/agenda/dress-code";
import { getSessionUser, requireAdmin } from "@/features/auth/session";
import { sortCompaniesByName } from "@/features/companies/order";
import { toConsultantView } from "@/features/consultants/consultant";
import {
  guestCompanies,
  guestConsultants,
  guestEvents,
  guestProfiles,
} from "@/features/guest/guest-data";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  CompanyConsultant,
  CompanySummary,
  EventDaySetting,
  FsyEvent,
  Profile,
} from "@/lib/types";
import { toDatetimeLocal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Administração" };

export default async function AdminPage() {
  const user = await getSessionUser();
  const isGuest = user?.type === "GUEST";
  const adminUser = await requireAdmin();
  if (!adminUser && !isGuest) redirect("/dashboard");

  let companies: CompanySummary[];
  let consultants: CompanyConsultant[];
  let events: FsyEvent[];
  let profiles: Profile[];
  let daySettings: EventDaySetting[];

  if (isGuest) {
    companies = guestCompanies();
    consultants = guestConsultants();
    events = guestEvents();
    profiles = guestProfiles();
    daySettings = [];
  } else {
    const admin = createAdminClient();

    const [
      companiesRes,
      consultantsRes,
      eventsRes,
      profilesRes,
      daySettingsRes,
    ] = await Promise.all([
      admin
        .from("companies")
        .select(
          "id, name, scripture, assistant_coordinator_male_id, assistant_coordinator_female_id"
        )
        .order("name"),
      admin.from("company_consultants").select("*").order("created_at"),
      admin.from("events").select("*").order("start_time"),
      admin.from("profiles").select("*").order("full_name"),
      admin.from("event_day_settings").select("*").order("date"),
    ]);

    companies = (companiesRes.data ?? []) as CompanySummary[];
    consultants = (consultantsRes.data ?? []) as CompanyConsultant[];
    events = (eventsRes.data ?? []) as FsyEvent[];
    profiles = (profilesRes.data ?? []) as Profile[];
    daySettings = (daySettingsRes.data ?? []) as EventDaySetting[];
  }

  companies = sortCompaniesByName(companies);

  const adminCompanies: AdminCompany[] = companies.map((c) => {
    const assigned = consultants.filter((x) => x.company_id === c.id);
    return {
      id: c.id,
      name: c.name,
      assistant_coordinator_male_id: c.assistant_coordinator_male_id,
      assistant_coordinator_female_id: c.assistant_coordinator_female_id,
      consultants: assigned.map((x) => x.consultant_name),
      consultantIds: assigned.map((x) => x.id),
    };
  });

  const usedCodes = new Set<string>();
  const adminConsultants: AdminConsultant[] = consultants.map((consultant) => {
    const view = toConsultantView(consultant, usedCodes);
    return {
      id: view.id,
      code: view.code,
      firstName: view.firstName,
      lastName: view.lastName,
      fullName: view.fullName,
      age: view.age,
      sex: view.sex,
      whatsapp: view.whatsapp,
      companyId: view.companyId,
    };
  });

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

  const adminDates = Array.from(
    new Set(adminEvents.map((event) => event.date))
  ).sort();
  const dressCodes = buildDressCodeMap(adminDates, daySettings);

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
        consultants={adminConsultants}
        events={adminEvents}
        dressCodes={dressCodes}
        coordinators={coordinators}
        assistantCoordinators={assistantCoordinators}
      />
    </>
  );
}
