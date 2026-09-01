import { getSessionUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AppShell } from "@/components/app-shell";
import { CompanyDashboard } from "@/components/dashboard/company-dashboard";
import { LeadershipDashboard } from "@/components/dashboard/leadership-dashboard";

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

  const [companies, events, plans, coordinators] = await Promise.all([
    admin.from("companies").select("*").order("name"),
    admin.from("events").select("*").order("start_time"),
    admin.from("activity_plans").select("*"),
    admin.from("profiles").select("id, full_name, role"),
  ]);

  const isAssistant = user.role === "ASSISTANT_COORDINATOR";
  const visibleCompanies = isAssistant
    ? (companies.data ?? []).filter(
        (c) =>
          c.assistant_coordinator_male_id === user.profileId ||
          c.assistant_coordinator_female_id === user.profileId
      )
    : (companies.data ?? []);

  return (
    <AppShell>
      <LeadershipDashboard
        role={user.role}
        companies={visibleCompanies}
        events={events.data ?? []}
        plans={plans.data ?? []}
        coordinators={coordinators.data ?? []}
      />
    </AppShell>
  );
}
