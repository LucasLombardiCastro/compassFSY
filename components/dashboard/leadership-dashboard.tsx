import { AlertTriangle, Building2, CheckCircle2, ClipboardList, Users } from "lucide-react";
import type { ActivityPlan, Company, FsyEvent, ProfileRole } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CoordinatorRow {
  id: string;
  full_name: string;
  role: string;
}

interface LeadershipDashboardProps {
  role: ProfileRole;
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

const ROLE_SUBTITLE: Record<ProfileRole, string> = {
  DIRECTOR: "Visão global do evento",
  COORDINATOR: "Visão geral das companhias",
  ASSISTANT_COORDINATOR: "Companhias sob sua responsabilidade",
};

export function LeadershipDashboard({
  role,
  companies,
  events,
  plans,
  coordinators,
}: LeadershipDashboardProps) {
  const companyEvents = events.filter((e) =>
    e.target_roles.includes("CONSULTANTS")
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
    <div className="space-y-6 animate-fade-up">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-magenta">
          {ROLE_LABELS[role]}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">{ROLE_SUBTITLE[role]}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="shadow-soft border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Companhias
            </CardTitle>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-cyan/25">
              <Building2 className="h-4 w-4 text-foreground" />
            </span>
          </CardHeader>
          <CardContent className="text-3xl font-extrabold tracking-tight">
            {companies.length}
          </CardContent>
        </Card>
        <Card className="shadow-soft border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Atividades
            </CardTitle>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-orange/20">
              <ClipboardList className="h-4 w-4 text-foreground" />
            </span>
          </CardHeader>
          <CardContent className="text-3xl font-extrabold tracking-tight">
            {companyEvents.length}
          </CardContent>
        </Card>
        <Card className="shadow-soft border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Conclusão global
            </CardTitle>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-green/20">
              <CheckCircle2 className="h-4 w-4 text-foreground" />
            </span>
          </CardHeader>
          <CardContent className="text-3xl font-extrabold tracking-tight">
            {globalPct}%
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-soft border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4 text-brand-orange" />
            Companhias abaixo de 50%
          </CardTitle>
        </CardHeader>
        <CardContent>
          {belowHalf.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma companhia abaixo de 50%. Ótimo trabalho!
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {belowHalf.map(({ company, pct }) => (
                <li key={company.id} className="flex items-center justify-between py-3">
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

      {coordinators.length > 0 && (
        <Card className="shadow-soft border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-brand-magenta" />
              Liderança cadastrada
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {coordinators.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span>{c.full_name}</span>
                <Badge variant="outline">{ROLE_LABELS[c.role] ?? c.role}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
