import { getSessionUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AppShell } from "@/components/app-shell";
import { AgendaView } from "@/components/agenda/agenda-view";
import type { ActivityPlan, FsyEvent } from "@/lib/types";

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

export default async function AgendaPage() {
  const user = await getSessionUser();

  if (!user) {
    return <AppShell><p className="text-muted-foreground">Sessão expirada.</p></AppShell>;
  }

  const admin = createAdminClient();

  const targetRole = user.type === "COMPANY" ? "COMPANY" : user.role;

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
      e.target_roles.includes("COMPANY")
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
        />
      </AppShell>
    );
  }

  const [eventsRes, plansRes] = await Promise.all([
    admin.from("events").select("*").order("start_time"),
    admin.from("activity_plans").select("*").eq("profile_id", user.profileId),
  ]);

  const events = (eventsRes.data ?? []).filter((e) =>
    e.target_roles.includes(targetRole)
  ) as FsyEvent[];
  const plans = plansRes.data as ActivityPlan[];

  const data: AgendaEventData[] = events.map((e) => {
    const plan = plans.find((p) => p.event_id === e.id);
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

  return (
    <AppShell>
      <AgendaView userType="profile" consultants={[]} events={data} />
    </AppShell>
  );
}
