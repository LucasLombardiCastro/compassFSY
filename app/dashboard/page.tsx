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

  if (user.role === "STAFF") {
    const [companies, events, plans, coordinators] = await Promise.all([
      admin.from("companies").select("*").order("name"),
      admin.from("events").select("*").order("start_time"),
      admin.from("activity_plans").select("*"),
      admin.from("profiles").select("id, full_name, role"),
    ]);

    return (
      <AppShell>
        <LeadershipDashboard
          profileId={user.profileId}
          role="STAFF"
          companies={companies.data ?? []}
          events={events.data ?? []}
          plans={plans.data ?? []}
          coordinators={coordinators.data ?? []}
        />
      </AppShell>
    );
  }

  const [companies, events, plans, coordinators] = await Promise.all([
    admin.from("companies").select("*").order("name"),
    admin.from("events").select("*").order("start_time"),
    admin.from("activity_plans").select("*"),
    admin.from("profiles").select("id, full_name, role"),
  ]);

  const myCompanies = (companies.data ?? []).filter(
    (c) =>
      c.assistant_coordinator_male_id === user.profileId ||
      c.assistant_coordinator_female_id === user.profileId
  );

  return (
    <AppShell>
      <LeadershipDashboard
        profileId={user.profileId}
        role="ASSISTANT_COORDINATOR"
        companies={myCompanies}
        events={events.data ?? []}
        plans={plans.data ?? []}
        coordinators={coordinators.data ?? []}
      />
    </AppShell>
  );
}
