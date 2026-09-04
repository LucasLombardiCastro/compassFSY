import { getSessionUser, isAdminRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AppShell } from "@/components/app-shell";
import { CompanyDashboard } from "@/components/dashboard/company-dashboard";
import { LeadershipDashboard } from "@/components/dashboard/leadership-dashboard";
import type { ActivityPlan, Company, FsyEvent, Profile } from "@/lib/types";
import {
  buildAssistantCoordinatorGroups,
  buildCompanyPlanGroups,
} from "@/lib/planning";
import { getFsyStartIso } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    return <AppShell><p className="text-muted-foreground">Sessão expirada.</p></AppShell>;
  }

  if (user.type === "COMPANY") {
    return (
      <AppShell>
        <CompanyDashboard companyId={user.companyId} />
      </AppShell>
    );
  }

  const admin = createAdminClient();

  const [companiesRes, eventsRes, plansRes, coordinatorsRes, consultantsRes] =
    await Promise.all([
      admin.from("companies").select("*").order("name"),
      admin.from("events").select("*").order("start_time"),
      admin.from("activity_plans").select("*"),
      admin.from("profiles").select("*").order("full_name"),
      admin.from("company_consultants").select("*").order("created_at"),
    ]);

  const isAssistant = user.role === "ASSISTANT_COORDINATOR";

  const allCompanies = (companiesRes.data ?? []) as Company[];
  const visibleCompanies = isAssistant
    ? allCompanies.filter(
        (c) =>
          c.assistant_coordinator_male_id === user.profileId ||
          c.assistant_coordinator_female_id === user.profileId
      )
    : allCompanies;

  const events = (eventsRes.data ?? []) as FsyEvent[];
  const plans = (plansRes.data ?? []) as ActivityPlan[];
  const profiles = (coordinatorsRes.data ?? []) as Profile[];
  const consultants = consultantsRes.data ?? [];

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

  const coordinators = profiles.map((p) => ({
    id: p.id,
    full_name: p.full_name,
    role: p.role,
  }));

  return (
    <AppShell>
      <LeadershipDashboard
        role={user.role}
        displayName={user.fullName}
        fsyStartIso={getFsyStartIso(events)}
        companies={visibleCompanies}
        events={events}
        plans={plans}
        coordinators={coordinators}
        companyGroups={companyGroups}
        assistants={assistantGroups}
        isAdmin={isAdminRole(user.role)}
      />
    </AppShell>
  );
}
