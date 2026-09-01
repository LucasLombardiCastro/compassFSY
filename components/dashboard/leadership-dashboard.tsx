import { AlertTriangle, Building2, CheckCircle2, ClipboardList } from "lucide-react";
import type { ActivityPlan, Company, FsyEvent } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CoordinatorRow {
  id: string;
  full_name: string;
  role: string;
}

interface LeadershipDashboardProps {
  profileId: string;
  role: "STAFF" | "ASSISTANT_COORDINATOR";
  companies: Company[];
  events: FsyEvent[];
  plans: ActivityPlan[];
  coordinators: CoordinatorRow[];
}

function companyCompletion(
  company: Company,
  companyEvents: FsyEvent[],
  plans: ActivityPlan[]
) {
  const companyPlans = plans.filter((p) => p.company_id === company.id);
  const completedEventIds = new Set(
    companyPlans.filter((p) => p.is_completed).map((p) => p.event_id)
  );
  const completed = companyEvents.filter((e) => completedEventIds.has(e.id)).length;
  const total = companyEvents.length;
  return total === 0 ? 100 : Math.round((completed / total) * 100);
}

export function LeadershipDashboard({
  role,
  companies,
  events,
  plans,
  coordinators,
}: LeadershipDashboardProps) {
  const companyEvents = events.filter((e) =>
    e.target_roles.includes("COMPANY")
  );

  const rows = companies.map((company) => ({
    company,
    pct: companyCompletion(company, companyEvents, plans),
  }));

  const globalPct = rows.length
    ? Math.round(rows.reduce((acc, r) => acc + r.pct, 0) / rows.length)
    : 0;

  const belowHalf = rows.filter((r) => r.pct < 50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          {role === "STAFF"
            ? "Visão global do evento"
            : "Companhias sob sua responsabilidade"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Companhias</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="text-2xl font-bold">{companies.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Atividades</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="text-2xl font-bold">{companyEvents.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conclusão global</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="text-2xl font-bold">{globalPct}%</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Companhias abaixo de 50%
          </CardTitle>
        </CardHeader>
        <CardContent>
          {belowHalf.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma companhia abaixo de 50%. Ótimo trabalho!
            </p>
          ) : (
            <ul className="divide-y">
              {belowHalf.map(({ company, pct }) => (
                <li
                  key={company.id}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-sm font-medium">{company.name}</span>
                  <Badge variant={pct < 25 ? "destructive" : "secondary"}>
                    {pct}%
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {coordinators.length > 0 && role === "STAFF" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Liderança cadastrada</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {coordinators.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span>{c.full_name}</span>
                <Badge variant="outline">{c.role}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
