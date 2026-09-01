"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import type { AgendaEventData } from "@/app/agenda/page";
import { cn, formatDateShort, toDateKey } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EventPlanEditor, EventSummary } from "@/components/agenda/event-plan-editor";

interface AgendaViewProps {
  userType: "company" | "profile";
  consultants: string[];
  events: AgendaEventData[];
  canEdit?: boolean;
  title?: string;
}

type ViewMode = "cards" | "accordion";

export function AgendaView({
  consultants,
  events,
  canEdit = true,
  title = "Agenda",
}: AgendaViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("cards");

  const dateKeys = useMemo(() => {
    const keys = Array.from(
      new Set(events.map((e) => toDateKey(e.start_time)))
    ).sort();
    return keys;
  }, [events]);

  const [activeDay, setActiveDay] = useState<string>(dateKeys[0] ?? "");

  const eventsByDay = useMemo(() => {
    const map = new Map<string, AgendaEventData[]>();
    for (const e of events) {
      const k = toDateKey(e.start_time);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
    return map;
  }, [events]);

  if (events.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">
          Nenhuma atividade disponível para o seu perfil.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
          <Button
            variant={viewMode === "cards" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setViewMode("cards")}
            title="Cartões"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "accordion" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setViewMode("accordion")}
            title="Lista"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeDay} onValueChange={setActiveDay}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1">
          {dateKeys.map((k) => (
            <TabsTrigger
              key={k}
              value={k}
              className="min-h-[44px] flex-1 sm:flex-none"
            >
              {formatDateShort(new Date(`${k}T12:00:00`))}
            </TabsTrigger>
          ))}
        </TabsList>

        {dateKeys.map((k) => (
          <TabsContent key={k} value={k}>
            {viewMode === "cards" ? (
              <div className="grid gap-4 md:grid-cols-2">
                {(eventsByDay.get(k) ?? []).map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    consultants={consultants}
                    canEdit={canEdit}
                  />
                ))}
              </div>
            ) : (
              <Accordion type="single" collapsible className="w-full">
                {(eventsByDay.get(k) ?? []).map((event) => (
                  <AccordionItem key={event.id} value={event.id}>
                    <AccordionTrigger>
                      <EventSummary event={event} />
                    </AccordionTrigger>
                    <AccordionContent>
                      {canEdit ? (
                        <EventPlanEditor event={event} consultants={consultants} />
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Somente visualização.
                        </p>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function EventCard({
  event,
  consultants,
  canEdit,
}: {
  event: AgendaEventData;
  consultants: string[];
  canEdit: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="overflow-hidden shadow-soft border-border/60">
      <div
        className="h-1.5"
        style={{ backgroundColor: event.color_code }}
      />
      <CardContent className="p-4 space-y-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full text-left"
        >
          <EventSummary event={event} />
        </button>
        {open && canEdit && (
          <EventPlanEditor event={event} consultants={consultants} />
        )}
        {open && !canEdit && (
          <p className="text-sm text-muted-foreground">Somente visualização.</p>
        )}
        {canEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen((v) => !v)}
            className={cn("w-full", open && "text-muted-foreground")}
          >
            {open ? "Recolher" : "Planejar atividade"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
