import { BookOpen, Users } from "lucide-react";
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
    e.target_roles.includes("CONSULTANTS")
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

  const progress =
    companyEvents.length === 0
      ? 100
      : Math.round(
          ((companyEvents.length - pending.length) / companyEvents.length) * 100
        );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="relative overflow-hidden rounded-3xl bg-brand-ink p-7 text-white shadow-soft">
        <div className="brand-gradient absolute inset-x-0 top-0 h-1.5" />
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-30 blur-2xl"
          style={{ backgroundColor: "#7DE3F4" }}
        />
        <div
          className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full opacity-20 blur-2xl"
          style={{ backgroundColor: "#E10F54" }}
        />
        <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
          Sua companhia
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
          {company.name}
        </h1>
        <p className="mt-1 text-sm text-white/70">
          Planejamento de atividades — FSY 2027
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="shadow-soft border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Consultores
            </CardTitle>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-cyan/25">
              <Users className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold tracking-tight">
              {consultants.length}
            </p>
            <ul className="mt-2 space-y-1">
              {consultants.map((c) => (
                <li key={c.id} className="text-sm text-muted-foreground">
                  {c.consultant_name}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Progresso
            </CardTitle>
            <Badge
              variant={pending.length === 0 ? "secondary" : "destructive"}
            >
              {progress}%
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

      <Card className="shadow-soft border-border/60">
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

      <Card className="shadow-soft border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4 text-brand-green" />
            Escritura da Companhia
          </CardTitle>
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
