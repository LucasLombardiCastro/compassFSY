"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, LayoutGrid, List, Users } from "lucide-react";
import type { AgendaEventData } from "@/app/agenda/page";
import type { PlanGroup } from "@/lib/planning";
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
import {
  EventPlanEditor,
  EventSummary,
  NoPlanningSummary,
} from "@/components/agenda/event-plan-editor";
import { CompanyPlansModal } from "@/components/agenda/company-plans-modal";
import { AgendaExport } from "@/components/agenda/agenda-export";

interface AgendaViewProps {
  userType: "company" | "profile";
  consultants: string[];
  events: AgendaEventData[];
  canEdit?: boolean;
  title?: string;
  companies?: PlanGroup[];
  assistants?: PlanGroup[];
}

type ViewMode = "cards" | "accordion";

export function AgendaView({
  consultants,
  events,
  canEdit = true,
  title = "Agenda",
  companies,
  assistants,
}: AgendaViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [openId, setOpenId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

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

  const hasCompanies = Boolean(
    (companies && companies.length > 0) || (assistants && assistants.length > 0)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
        <div className="flex items-center gap-2">
          {events.length > 0 && (
            <AgendaExport
              events={events}
              consultants={consultants}
              companies={companies ?? []}
              assistants={assistants ?? []}
            />
          )}
          {hasCompanies && (
            <Button
              variant="outline"
              size="touch"
              onClick={() => setModalOpen(true)}
              className="gap-2 rounded-full"
            >
              <Users className="h-4 w-4 text-brand-magenta" />
              <span className="hidden sm:inline">Companhias</span>
            </Button>
          )}
          <div className="flex items-center gap-1 rounded-full bg-muted p-1">
            <Button
              variant={viewMode === "cards" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("cards")}
              title="Cartões"
              className="rounded-full"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "accordion" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("accordion")}
              title="Lista"
              className="rounded-full"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {events.length === 0 ? (
        <p className="text-muted-foreground">
          Nenhuma atividade disponível para o seu perfil.
        </p>
      ) : (
        <Tabs value={activeDay} onValueChange={setActiveDay}>
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1">
            {dateKeys.map((k) => (
              <TabsTrigger
                key={k}
                value={k}
                className="min-h-[44px] flex-1 rounded-full sm:flex-none"
              >
                {formatDateShort(new Date(`${k}T12:00:00`))}
              </TabsTrigger>
            ))}
          </TabsList>

          {dateKeys.map((k) => (
            <TabsContent key={k} value={k} className="animate-fade-up">
              {viewMode === "cards" ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {(eventsByDay.get(k) ?? []).map((event, i) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      consultants={consultants}
                      canEdit={canEdit}
                      index={i}
                      open={openId === event.id}
                      onToggle={() =>
                        setOpenId((cur) => (cur === event.id ? null : event.id))
                      }
                    />
                  ))}
                </div>
              ) : (
                <Accordion type="single" collapsible className="w-full">
                  {(eventsByDay.get(k) ?? []).map((event) =>
                    event.requires_planning ? (
                      <AccordionItem key={event.id} value={event.id}>
                        <AccordionTrigger className="py-4 hover:no-underline">
                          <EventSummary event={event} className="flex-1 text-left" />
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
                    ) : (
                      <div key={event.id} className="border-b py-4">
                        <NoPlanningSummary event={event} />
                      </div>
                    )
                  )}
                </Accordion>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      {hasCompanies && (
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="group flex w-full items-center justify-center gap-3.5 rounded-2xl border border-border bg-white/90 px-6 py-4 text-left shadow-soft backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-pop sm:w-auto sm:px-10"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-cyan/25 text-brand-cyanStrong transition-colors group-hover:bg-brand-cyan/40">
              <Users className="h-5 w-5" />
            </span>
            <span className="text-left leading-tight">
              <span className="block font-display text-base font-bold text-brand-ink">
                Ver planejamento das companhias
              </span>
              <span className="block text-xs font-medium text-muted-foreground">
                Acompanhe o progresso de cada companhia e coord. assistente
              </span>
            </span>
          </button>
        </div>
      )}

      {hasCompanies && (
        <CompanyPlansModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          companies={companies ?? []}
          assistants={assistants ?? []}
        />
      )}
    </div>
  );
}

function EventCard({
  event,
  consultants,
  canEdit,
  index,
  open,
  onToggle,
}: {
  event: AgendaEventData;
  consultants: string[];
  canEdit: boolean;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const needsPlanning = event.requires_planning !== false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: index * 0.04,
      }}
      whileHover={{ y: -2 }}
      className="min-w-0"
    >
      <Card
        className={cn(
          "relative overflow-hidden transition-shadow",
          !needsPlanning
            ? "border-border/60 shadow-soft"
            : open
              ? "border-border/60 shadow-pop"
              : "border-border/60 shadow-soft hover:shadow-pop"
        )}
      >
        <span
          className={cn(
            "absolute inset-y-0 left-0 w-[3px]",
            !needsPlanning && "opacity-50"
          )}
          style={{ backgroundColor: event.color_code }}
        />
        <CardContent className="relative p-4 pl-5">
          {needsPlanning ? (
            <button type="button" onClick={onToggle} className="w-full text-left">
              <EventSummary event={event} />
            </button>
          ) : (
            <NoPlanningSummary event={event} />
          )}

          {needsPlanning && (
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pt-4">
                    {canEdit ? (
                      <EventPlanEditor event={event} consultants={consultants} />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Somente visualização.
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {needsPlanning &&
            canEdit &&
            (open ? (
              <div className="mt-2 flex justify-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onToggle}
                  className="h-8 w-8 rounded-full text-muted-foreground"
                  title="Recolher"
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggle}
                className="mt-2 w-full rounded-full"
              >
                Planejar atividade
                <ChevronDown className="h-4 w-4" />
              </Button>
            ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}
