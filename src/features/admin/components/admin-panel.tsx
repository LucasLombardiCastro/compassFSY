"use client";

import { Building2, CalendarClock, Plus, Users } from "lucide-react";
import { useMemo, useState } from "react";

import type {
  AdminCompany,
  AdminCoordinator,
  AdminEvent,
} from "@/app/(app)/admin/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BackupButton } from "@/features/admin/components/backup-button";
import { CompaniesPanel } from "@/features/companies/components/companies-panel";
import { EventsPanel } from "@/features/events/components/events-panel";
import { LeaderEditDialog } from "@/features/leaders/components/leader-edit-dialog";
import { LeaderForm } from "@/features/leaders/components/leader-form";
import { ROLE_LABELS } from "@/lib/constants";

interface AdminPanelProps {
  companies: AdminCompany[];
  events: AdminEvent[];
  coordinators: AdminCoordinator[];
  assistantCoordinators: AdminCoordinator[];
}

export function AdminPanel({
  companies,
  events,
  coordinators,
  assistantCoordinators,
}: AdminPanelProps) {
  const [tab, setTab] = useState("companies");
  const [leaderOpen, setLeaderOpen] = useState(false);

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
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-magenta">
            Administração
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Painel Admin
          </h1>
          <p className="text-muted-foreground">
            Gestão de companhias, eventos e coordenação
          </p>
        </div>
        <BackupButton />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-muted p-1">
          <TabsTrigger
            value="companies"
            className="min-h-[44px] gap-2 rounded-full"
          >
            <Building2 className="h-4 w-4" />
            Companhias
          </TabsTrigger>
          <TabsTrigger
            value="events"
            className="min-h-[44px] gap-2 rounded-full"
          >
            <CalendarClock className="h-4 w-4" />
            Eventos
          </TabsTrigger>
          <TabsTrigger
            value="coordinators"
            className="min-h-[44px] gap-2 rounded-full"
          >
            <Users className="h-4 w-4" />
            Liderança
          </TabsTrigger>
        </TabsList>

        <TabsContent value="companies" className="mt-4">
          <CompaniesPanel
            companies={companies}
            assistantCoordinators={assistantCoordinators}
          />
        </TabsContent>

        <TabsContent value="events" className="mt-4">
          <EventsPanel events={events} />
        </TabsContent>

        <TabsContent value="coordinators" className="mt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {coordinators.length} liderança(s) cadastrada(s)
            </p>
            <Button
              onClick={() => setLeaderOpen(true)}
              className="gap-2 rounded-full"
            >
              <Plus className="h-4 w-4" />
              Adicionar líder
            </Button>
          </div>

          <div className="mt-4 space-y-2">
            {coordinators.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nenhuma liderança cadastrada ainda.
              </p>
            )}
            {coordinators.map((c) => (
              <Card key={c.id} className="shadow-soft border-border/60">
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">{c.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {assignment.get(c.id)?.length ?? 0} companhia(s)
                      atribuída(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline">
                        {ROLE_LABELS[c.role] ?? c.role}
                      </Badge>
                      {(assignment.get(c.id) ?? []).map((name) => (
                        <span
                          key={name}
                          className="text-xs text-muted-foreground"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                    <LeaderEditDialog leader={c} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={leaderOpen} onOpenChange={setLeaderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Adicionar líder</DialogTitle>
          </DialogHeader>
          <LeaderForm onClose={() => setLeaderOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
