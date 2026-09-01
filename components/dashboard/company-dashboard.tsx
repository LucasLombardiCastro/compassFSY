import { Users } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Company, ActivityPlan } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScriptureEditor } from "@/components/dashboard/scripture-editor";

interface CompanyDashboardProps {
  companyId: string;
}

export async function CompanyDashboard({ companyId }: CompanyDashboardProps) {
  const admin = createAdminClient();

  const [companyRes, consultantsRes, eventsRes, plansRes, coordinatorsRes] =
    await Promise.all([
      admin.from("companies").select("*").eq("id", companyId).single(),
      admin
        .from("company_consultants")
        .select("*")
        .eq("company_id", companyId)
        .order("created_at"),
      admin.from("events").select("*").order("start_time"),
      admin.from("activity_plans").select("*").eq("company_id", companyId),
      admin.from("profiles").select("id, full_name"),
    ]);

  const company = companyRes.data as Company | null;
  if (!company) return <p>Companhia não encontrada.</p>;

  const consultants = consultantsRes.data ?? [];
  const companyEvents = (eventsRes.data ?? []).filter((e) =>
    e.target_roles.includes("COMPANY")
  );
  const plans = plansRes.data as ActivityPlan[];

  const completedEventIds = new Set(
    plans.filter((p) => p.is_completed).map((p) => p.event_id)
  );
  const pending = companyEvents.filter((e) => !completedEventIds.has(e.id));
  const coordinators = coordinatorsRes.data ?? [];

  const coordNames = coordinators
    .filter(
      (c) =>
        c.id === company.assistant_coordinator_male_id ||
        c.id === company.assistant_coordinator_female_id
    )
    .map((c) => c.full_name);

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-br from-primary to-indigo-600 p-6 text-primary-foreground">
        <h1 className="text-2xl font-bold tracking-tight">{company.name}</h1>
        <p className="mt-1 text-sm opacity-90">
          Planejamento de atividades — FSY 2027
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Consultores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{consultants.length}</p>
            <ul className="mt-2 space-y-1">
              {consultants.map((c) => (
                <li key={c.id} className="text-sm text-muted-foreground">
                  {c.consultant_name}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendências</CardTitle>
            <Badge variant={pending.length === 0 ? "secondary" : "destructive"}>
              {pending.length}
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {pending.length === 0
                ? "Todas as atividades planejadas!"
                : `${pending.length} atividade(s) aguardando planejamento.`}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Coordenadores Assistentes</CardTitle>
        </CardHeader>
        <CardContent>
          {coordNames.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum coordenador atribuído.
            </p>
          ) : (
            <ul className="space-y-1">
              {coordNames.map((n) => (
                <li key={n} className="text-sm">
                  {n}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Escritura da Companhia</CardTitle>
        </CardHeader>
        <CardContent>
          <ScriptureEditor
            companyId={companyId}
            initialScripture={company.scripture}
          />
        </CardContent>
      </Card>
    </div>
  );
}
