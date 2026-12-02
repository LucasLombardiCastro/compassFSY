import type { Metadata } from "next";

import { getSessionUser, isAdminRole } from "@/features/auth/session";
import { sortCompaniesByName } from "@/features/companies/order";
import { CompanyDashboard } from "@/features/dashboard/components/company-dashboard";
import { LeadershipDashboard } from "@/features/dashboard/components/leadership-dashboard";
import {
  guestCompanies,
  guestConsultants,
  guestEvents,
  guestPlans,
  guestProfiles,
} from "@/features/guest/guest-data";
import {
  buildAssistantCoordinatorGroups,
  buildCompanyPlanGroups,
} from "@/features/planning/planning";
import { GUEST_DISPLAY_NAME } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  ActivityPlan,
  CompanyConsultant,
  CompanySummary,
  FsyEvent,
  Profile,
  ProfileRole,
} from "@/lib/types";
import { getFsyStartIso } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Painel" };

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <>
        <p className="text-muted-foreground">Sessão expirada.</p>
      </>
    );
  }

  if (user.type === "COMPANY") {
    return (
      <>
        <CompanyDashboard companyId={user.companyId} />
      </>
    );
  }

  const isGuest = user.type === "GUEST";
  const effectiveRole: ProfileRole = isGuest ? "COORDINATOR" : user.role;
  const effectiveName = isGuest ? GUEST_DISPLAY_NAME : user.fullName;
  const profileId = isGuest ? null : user.profileId;

  let allCompanies: CompanySummary[];
  let events: FsyEvent[];
  let plans: ActivityPlan[];
  let profiles: Profile[];
  let consultants: CompanyConsultant[];

  if (isGuest) {
    allCompanies = guestCompanies();
    events = guestEvents();
    plans = guestPlans();
    profiles = guestProfiles();
    consultants = guestConsultants();
  } else {
    const admin = createAdminClient();
    const [companiesRes, eventsRes, plansRes, coordinatorsRes, consultantsRes] =
      await Promise.all([
        admin
          .from("companies")
          .select(
            "id, name, scripture, assistant_coordinator_male_id, assistant_coordinator_female_id"
          )
          .order("name"),
        admin.from("events").select("*").order("start_time"),
        admin.from("activity_plans").select("*"),
        admin.from("profiles").select("*").order("full_name"),
        admin.from("company_consultants").select("*").order("created_at"),
      ]);

    allCompanies = (companiesRes.data ?? []) as CompanySummary[];
    events = (eventsRes.data ?? []) as FsyEvent[];
    plans = (plansRes.data ?? []) as ActivityPlan[];
    profiles = (coordinatorsRes.data ?? []) as Profile[];
    consultants = consultantsRes.data ?? [];
  }

  allCompanies = sortCompaniesByName(allCompanies);

  const isAssistant = effectiveRole === "ASSISTANT_COORDINATOR";

  const visibleCompanies = isAssistant
    ? allCompanies.filter(
        (c) =>
          c.assistant_coordinator_male_id === profileId ||
          c.assistant_coordinator_female_id === profileId
      )
    : allCompanies;

  const consultantsByCompany = (companyId: string) =>
    consultants
      .filter((x) => x.company_id === companyId)
      .map((x) => x.consultant_name);

  const companyGroups = buildCompanyPlanGroups(
    visibleCompanies,
    events,
    plans,
    consultantsByCompany
  );

  const assistants = isAssistant
    ? []
    : profiles
        .filter((p) => p.role === "ASSISTANT_COORDINATOR")
        .map((p) => ({ id: p.id, full_name: p.full_name }));

  const assistantGroups = buildAssistantCoordinatorGroups(
    assistants,
    events,
    plans
  );

  // Assistant coordinators do not need the leadership roster: hide it both
  // visually and from the client payload.
  const coordinators = isAssistant
    ? []
    : profiles.map((p) => ({
        id: p.id,
        full_name: p.full_name,
        role: p.role,
      }));

  return (
    <>
      <LeadershipDashboard
        role={effectiveRole}
        displayName={effectiveName}
        fsyStartIso={getFsyStartIso(events)}
        companies={visibleCompanies}
        events={events}
        plans={plans}
        coordinators={coordinators}
        companyGroups={companyGroups}
        assistants={assistantGroups}
        isAdmin={isGuest || isAdminRole(effectiveRole)}
        canChangePassword={!isGuest}
      />
    </>
  );
}
