import { getSessionUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AppShell } from "@/components/app-shell";
import { AgendaView } from "@/components/agenda/agenda-view";
import { CompanyPlansView } from "@/components/agenda/company-plans-view";
import type { ActivityPlan, Company, FsyEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

export interface AgendaEventData {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  location: string;
  color_code: string;
  is_separated: boolean;
  target_roles: string[];
  plans: {
    consultantIndex: number;
    planningText: string;
    isCompleted: boolean;
  }[];
}

export interface CompanyPlanEvent {
  id: string;
  title: string;
  start_time: string;
  location: string;
  color_code: string;
  is_separated: boolean;
  plans: {
    consultantIndex: number;
    consultantName: string;
    planningText: string;
    isCompleted: boolean;
  }[];
}

export interface CompanyPlansData {
  id: string;
  name: string;
  consultants: string[];
  events: CompanyPlanEvent[];
}

function mapCompanyPlans(
  company: Company,
  events: FsyEvent[],
  plans: ActivityPlan[],
  consultants: string[]
): CompanyPlanEvent[] {
  const companyEvents = events.filter((e) =>
    e.target_roles.includes("CONSULTANTS")
  );
  const companyPlans = plans.filter((p) => p.company_id === company.id);

  return companyEvents.map((e) => {
    const indices = e.is_separated
      ? consultants.map((_, i) => i + 1)
      : [0];
    return {
      id: e.id,
      title: e.title,
      start_time: e.start_time,
      location: e.location,
      color_code: e.color_code,
      is_separated: e.is_separated,
      plans: indices.map((idx) => {
        const plan = companyPlans.find(
          (p) => p.event_id === e.id && p.consultant_index === idx
        );
        return {
          consultantIndex: idx,
          consultantName: idx === 0 ? "Companhia" : consultants[idx - 1] ?? `Consultor ${idx}`,
          planningText: plan?.planning_text ?? "",
          isCompleted: plan?.is_completed ?? false,
        };
      }),
    };
  });
}

export default async function AgendaPage() {
  const user = await getSessionUser();

  if (!user) {
    return <AppShell><p className="text-muted-foreground">Sessão expirada.</p></AppShell>;
  }

  const admin = createAdminClient();

  if (user.type === "COMPANY") {
    const [eventsRes, consultantsRes, plansRes] = await Promise.all([
      admin.from("events").select("*").order("start_time"),
      admin
        .from("company_consultants")
        .select("*")
        .eq("company_id", user.companyId)
        .order("created_at"),
      admin
        .from("activity_plans")
        .select("*")
        .eq("company_id", user.companyId),
    ]);

    const events = (eventsRes.data ?? []).filter((e) =>
      e.target_roles.includes("CONSULTANTS")
    ) as FsyEvent[];
    const consultants = (consultantsRes.data ?? []).map(
      (c) => c.consultant_name
    );
    const plans = plansRes.data as ActivityPlan[];

    const data: AgendaEventData[] = events.map((e) => ({
      id: e.id,
      title: e.title,
      start_time: e.start_time,
      end_time: e.end_time,
      location: e.location,
      color_code: e.color_code,
      is_separated: e.is_separated,
      target_roles: e.target_roles,
      plans: (e.is_separated ? consultants.map((_, i) => i + 1) : [0]).map(
        (idx) => {
          const plan = plans.find(
            (p) => p.event_id === e.id && p.consultant_index === idx
          );
          return {
            consultantIndex: idx,
            planningText: plan?.planning_text ?? "",
            isCompleted: plan?.is_completed ?? false,
          };
        }
      ),
    }));

    return (
      <AppShell>
        <AgendaView
          userType="company"
          consultants={consultants}
          events={data}
          canEdit={true}
        />
      </AppShell>
    );
  }

  const targetRole = user.role;

  const [eventsRes, myPlansRes, companiesRes, consultantsRes, allPlansRes] =
    await Promise.all([
      admin.from("events").select("*").order("start_time"),
      admin.from("activity_plans").select("*").eq("profile_id", user.profileId),
      admin.from("companies").select("*").order("name"),
      admin.from("company_consultants").select("*").order("created_at"),
      admin.from("activity_plans").select("*"),
    ]);

  const allEvents = (eventsRes.data ?? []) as FsyEvent[];
  const myPlans = myPlansRes.data as ActivityPlan[];

  const ownEvents = allEvents.filter((e) => e.target_roles.includes(targetRole));
  const ownData: AgendaEventData[] = ownEvents.map((e) => {
    const plan = myPlans.find((p) => p.event_id === e.id);
    return {
      id: e.id,
      title: e.title,
      start_time: e.start_time,
      end_time: e.end_time,
      location: e.location,
      color_code: e.color_code,
      is_separated: e.is_separated,
      target_roles: e.target_roles,
      plans: [
        {
          consultantIndex: 0,
          planningText: plan?.planning_text ?? "",
          isCompleted: plan?.is_completed ?? false,
        },
      ],
    };
  });

  const allCompanies = (companiesRes.data ?? []) as Company[];
  const allConsultants = consultantsRes.data ?? [];
  const allPlans = allPlansRes.data as ActivityPlan[];

  const myCompanies =
    user.role === "ASSISTANT_COORDINATOR"
      ? allCompanies.filter(
          (c) =>
            c.assistant_coordinator_male_id === user.profileId ||
            c.assistant_coordinator_female_id === user.profileId
        )
      : allCompanies;

  const companyPlans: CompanyPlansData[] = myCompanies.map((company) => {
    const companyConsultants = allConsultants
      .filter((x) => x.company_id === company.id)
      .map((x) => x.consultant_name);
    return {
      id: company.id,
      name: company.name,
      consultants: companyConsultants,
      events: mapCompanyPlans(company, allEvents, allPlans, companyConsultants),
    };
  });

  return (
    <AppShell>
      <div className="space-y-12">
        <AgendaView
          userType="profile"
          consultants={[]}
          events={ownData}
          canEdit={true}
          title="Minhas atividades"
        />
        <CompanyPlansView companies={companyPlans} />
      </div>
    </AppShell>
  );
}
