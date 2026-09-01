"use client";

import { useMemo, useState } from "react";
import { Building2, CalendarClock, Users } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CompaniesPanel } from "@/components/admin/companies-panel";
import { EventsPanel } from "@/components/admin/events-panel";
import type { AdminCompany, AdminEvent } from "@/app/admin/page";

interface Coordinator {
  id: string;
  full_name: string;
  role: string;
}

interface AdminPanelProps {
  companies: AdminCompany[];
  events: AdminEvent[];
  coordinators: Coordinator[];
}

export function AdminPanel({
  companies,
  events,
  coordinators,
}: AdminPanelProps) {
  const [tab, setTab] = useState("companies");

  const assignment = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const c of companies) {
      for (const id of [
        c.assistant_coordinator_male_id,
        c.assistant_coordinator_female_id,
      ]) {
        if (!id) continue;
        if (!map.has(id)) map.set(id, []);
        map.get(id)!.push(c.name);
      }
    }
    return map;
  }, [companies]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Painel Admin</h1>
        <p className="text-muted-foreground">
          Gestão de companhias, eventos e coordenação
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-auto w-full justify-start gap-1 p-1">
          <TabsTrigger value="companies" className="min-h-[44px] gap-2">
            <Building2 className="h-4 w-4" />
            Companhias
          </TabsTrigger>
          <TabsTrigger value="events" className="min-h-[44px] gap-2">
            <CalendarClock className="h-4 w-4" />
            Eventos
          </TabsTrigger>
          <TabsTrigger value="coordinators" className="min-h-[44px] gap-2">
            <Users className="h-4 w-4" />
            Coordenadores
          </TabsTrigger>
        </TabsList>

        <TabsContent value="companies" className="mt-4">
          <CompaniesPanel companies={companies} coordinators={coordinators} />
        </TabsContent>

        <TabsContent value="events" className="mt-4">
          <EventsPanel events={events} />
        </TabsContent>

        <TabsContent value="coordinators" className="mt-4">
          <div className="space-y-2">
            {coordinators.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nenhuma liderança cadastrada ainda.
              </p>
            )}
            {coordinators.map((c) => (
              <Card key={c.id}>
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">{c.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {assignment.get(c.id)?.length ?? 0} companhia(s) atribuída(s)
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="outline">{c.role}</Badge>
                    {(assignment.get(c.id) ?? []).map((name) => (
                      <span key={name} className="text-xs text-muted-foreground">
                        {name}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
