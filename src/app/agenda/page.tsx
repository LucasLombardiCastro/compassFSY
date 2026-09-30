import { AppShell } from "@/components/layout/app-shell";
import { AgendaView } from "@/features/agenda/components/agenda-view";
import { getSessionUser } from "@/features/auth/session";
import {
  GUEST_PROFILE_ID,
  guestCompanies,
  guestConsultants,
  guestEvents,
  guestPlans,
  guestProfiles,
} from "@/features/guest/guest-data";
import {
  buildAssistantCoordinatorGroups,
  buildCompanyPlanGroups,
  type PlanGroup,
} from "@/features/planning/planning";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  ActivityPlan,
  Company,
  FsyEvent,
  Profile,
  TargetRole,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export interface AgendaEventData {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  location: string;
  color_code: string;
  is_separated: boolean;
  requires_planning: boolean;
  target_roles: string[];
  plans: {
    consultantIndex: number;
    planningText: string;
    isCompleted: boolean;
  }[];
}

export default async function AgendaPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <AppShell>
        <p className="text-muted-foreground">Sessão expirada.</p>
      </AppShell>
    );
  }

  const admin = createAdminClient();

  if (user.type === "COMPANY") {
    const [eventsRes, consultantsRes, plansRes, companyRes] = await Promise.all(
      [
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
        admin
          .from("companies")
          .select(
            "assistant_coordinator_male_id, assistant_coordinator_female_id"
          )
          .eq("id", user.companyId)
          .single(),
      ]
    );

    const events = (eventsRes.data ?? []).filter((e) =>
      e.target_roles.includes("CONSULTANTS")
    ) as FsyEvent[];
    const consultants = (consultantsRes.data ?? []).map(
      (c) => c.consultant_name
    );
    const plans = plansRes.data as ActivityPlan[];

    const assistantIds = [
      companyRes.data?.assistant_coordinator_male_id,
      companyRes.data?.assistant_coordinator_female_id,
    ].filter((id): id is string => Boolean(id));
    let assistantNames: string[] = [];
    if (assistantIds.length > 0) {
      const { data: assistantProfiles } = await admin
        .from("profiles")
        .select("full_name")
        .in("id", assistantIds);
      assistantNames = (assistantProfiles ?? []).map((p) => p.full_name);
    }

    const data: AgendaEventData[] = events.map((e) => ({
      id: e.id,
      title: e.title,
      start_time: e.start_time,
      end_time: e.end_time,
      location: e.location,
      color_code: e.color_code,
      is_separated: e.is_separated,
      requires_planning: e.requires_planning,
      target_roles: e.target_roles,
      plans: e.requires_planning
        ? (e.is_separated ? consultants.map((_, i) => i + 1) : [0]).map(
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
          )
        : [],
    }));

    return (
      <AppShell>
        <AgendaView
          userType="company"
          consultants={consultants}
          events={data}
          canEdit={true}
          companyName={user.companyName}
          assistantNames={assistantNames}
        />
      </AppShell>
    );
  }

  const isGuest = user.type === "GUEST";
  const targetRole: TargetRole =
    user.type === "GUEST" ? "COORDINATOR" : user.role;
  const profileId = user.type === "GUEST" ? GUEST_PROFILE_ID : user.profileId;

  let allEvents: FsyEvent[];
  let myPlans: ActivityPlan[];
  let allCompanies: Company[];
  let allConsultants: { company_id: string; consultant_name: string }[];
  let allPlans: ActivityPlan[];
  let profiles: Profile[];

  if (isGuest) {
    allEvents = guestEvents();
    allPlans = guestPlans();
    myPlans = allPlans.filter((p) => p.profile_id === GUEST_PROFILE_ID);
    allCompanies = guestCompanies();
    allConsultants = guestConsultants();
    profiles = guestProfiles();
  } else {
    const [
      eventsRes,
      myPlansRes,
      companiesRes,
      consultantsRes,
      allPlansRes,
      profilesRes,
    ] = await Promise.all([
      admin.from("events").select("*").order("start_time"),
      admin.from("activity_plans").select("*").eq("profile_id", user.profileId),
      admin.from("companies").select("*").order("name"),
      admin.from("company_consultants").select("*").order("created_at"),
      admin.from("activity_plans").select("*"),
      admin.from("profiles").select("*").order("full_name"),
    ]);

    allEvents = (eventsRes.data ?? []) as FsyEvent[];
    myPlans = myPlansRes.data as ActivityPlan[];
    allCompanies = (companiesRes.data ?? []) as Company[];
    allConsultants = consultantsRes.data ?? [];
    allPlans = allPlansRes.data as ActivityPlan[];
    profiles = (profilesRes.data ?? []) as Profile[];
  }

  const ownEvents = allEvents.filter((e) =>
    e.target_roles.includes(targetRole)
  );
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
      requires_planning: e.requires_planning,
      target_roles: e.target_roles,
      plans: e.requires_planning
        ? [
            {
              consultantIndex: 0,
              planningText: plan?.planning_text ?? "",
              isCompleted: plan?.is_completed ?? false,
            },
          ]
        : [],
    };
  });

  const myCompanies =
    targetRole === "ASSISTANT_COORDINATOR"
      ? allCompanies.filter(
          (c) =>
            c.assistant_coordinator_male_id === profileId ||
            c.assistant_coordinator_female_id === profileId
        )
      : allCompanies;

  const consultantsByCompany = (companyId: string) =>
    allConsultants
      .filter((x) => x.company_id === companyId)
      .map((x) => x.consultant_name);

  const companyGroups: PlanGroup[] = buildCompanyPlanGroups(
    myCompanies,
    allEvents,
    allPlans,
    consultantsByCompany
  );

  const assistants =
    targetRole === "ASSISTANT_COORDINATOR"
      ? []
      : profiles
          .filter((p) => p.role === "ASSISTANT_COORDINATOR")
          .map((p) => ({ id: p.id, full_name: p.full_name }));

  const assistantGroups: PlanGroup[] = buildAssistantCoordinatorGroups(
    assistants,
    allEvents,
    allPlans
  );

  return (
    <AppShell>
      <AgendaView
        userType="profile"
        consultants={[]}
        events={ownData}
        canEdit={true}
        companies={companyGroups}
        assistants={assistantGroups}
      />
    </AppShell>
  );
}
