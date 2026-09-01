"use client";

import { useMemo, useState } from "react";
import {
  BookLock,
  Building2,
  ChevronDown,
  MapPin,
  NotebookPen,
  UserRound,
  Users,
} from "lucide-react";
import type { PlanEvent, PlanGroup } from "@/lib/planning";
import { cn, formatDateShort, formatTime, toDateKey } from "@/lib/utils";
import { activityTypeColor, activityTypeLabel } from "@/lib/constants";
import { SoftBadge } from "@/components/ui/soft-badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface CompanyPlansModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  companies: PlanGroup[];
  assistants: PlanGroup[];
}

export function CompanyPlansModal({
  open,
  onOpenChange,
  companies,
  assistants,
}: CompanyPlansModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0 sm:rounded-3xl">
        <DialogHeader className="border-b border-border/60 px-6 py-5 pr-14">
          <DialogTitle className="font-display text-xl">
            Planejamento
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[70vh] overflow-y-auto p-6">
          {companies.length === 0 && assistants.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma companhia ou liderança sob sua responsabilidade.
            </p>
          ) : (
            <div className="space-y-8">
              {companies.length > 0 && (
                <section>
                  <SectionTitle
                    icon={<Building2 className="h-4 w-4" />}
                    title="Companhias"
                    accent="bg-brand-cyan"
                  />
                  <GroupList groups={companies} />
                </section>
              )}
              {assistants.length > 0 && (
                <section>
                  <SectionTitle
                    icon={<Users className="h-4 w-4" />}
                    title="Coord. Assistentes"
                    accent="bg-brand-magenta"
                  />
                  <GroupList groups={assistants} />
                </section>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SectionTitle({
  icon,
  title,
  accent,
}: {
  icon: React.ReactNode;
  title: string;
  accent: string;
}) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-lg text-foreground",
          accent + "/25"
        )}
      >
        {icon}
      </span>
      <h3 className="font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">
        {title}
      </h3>
    </div>
  );
}

function GroupList({ groups }: { groups: PlanGroup[] }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {groups.map((group) => (
        <AccordionItem
          key={group.id}
          value={group.id}
          className="border-border/60"
        >
          <AccordionTrigger className="py-4">
            <span className="flex items-center gap-2.5 text-left">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-cyan/25">
                {group.subtitle.includes("Coord. Assistente") ? (
                  <UserRound className="h-4 w-4" />
                ) : (
                  <Building2 className="h-4 w-4" />
                )}
              </span>
              <span>
                <span className="block font-display font-semibold">
                  {group.name}
                </span>
                <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-normal text-muted-foreground">
                  {group.subtitle
                    .filter((s) => s !== "Coord. Assistente")
                    .slice(0, 5)
                    .map((name) => (
                      <span key={name} className="inline-flex items-center gap-1">
                        <UserRound className="h-3 w-3" />
                        {name}
                      </span>
                    ))}
                  {group.subtitle.length > 5 && (
                    <span>+{group.subtitle.length - 5}</span>
                  )}
                </span>
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <GroupItem group={group} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function GroupItem({ group }: { group: PlanGroup }) {
  const dateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const e of group.events) keys.add(toDateKey(e.start_time));
    return Array.from(keys).sort();
  }, [group.events]);

  const [activeDay, setActiveDay] = useState<string>(dateKeys[0] ?? "");

  const dayEvents = useMemo(
    () => group.events.filter((e) => toDateKey(e.start_time) === activeDay),
    [group.events, activeDay]
  );

  if (dateKeys.length === 0) {
    return (
      <p className="pb-2 text-sm text-muted-foreground">
        Nenhuma atividade cadastrada.
      </p>
    );
  }

  return (
    <div className="space-y-3 pb-2">
      <Tabs value={activeDay} onValueChange={setActiveDay}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1">
          {dateKeys.map((k) => (
            <TabsTrigger
              key={k}
              value={k}
              className="min-h-[40px] flex-1 rounded-full sm:flex-none"
            >
              {formatDateShort(new Date(`${k}T12:00:00`))}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeDay} className="mt-3">
          {dayEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma atividade neste dia.
            </p>
          ) : (
            <div className="space-y-2">
              {dayEvents.map((event) => (
                <ActivityItem key={event.id} event={event} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ActivityItem({ event }: { event: PlanEvent }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-border/50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-muted/40"
      >
        <span
          className="h-8 w-1 shrink-0 rounded-full"
          style={{ backgroundColor: event.color_code }}
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-tight">
            {event.title}
          </span>
          <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {formatTime(event.start_time)} · {event.location}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {event.planned ? (
            <NotebookPen className="h-4 w-4 text-brand-green" />
          ) : (
            <BookLock className="h-4 w-4 text-brand-magenta" />
          )}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform",
              open && "rotate-180"
            )}
          />
        </span>
      </button>

      {open && (
        <div className="border-t border-border/50 p-3">
          <SoftBadge color={activityTypeColor(event.is_separated)}>
            {activityTypeLabel(event.is_separated)}
          </SoftBadge>

          <div className="mt-2.5 space-y-1.5">
            {event.plans.map((plan) => (
              <div
                key={plan.consultantIndex}
                className="rounded-xl bg-muted/50 px-3 py-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {plan.consultantName}
                  </span>
                  {plan.isCompleted ? (
                    <NotebookPen className="h-3.5 w-3.5 text-brand-green" />
                  ) : (
                    <BookLock className="h-3.5 w-3.5 text-brand-magenta" />
                  )}
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm">
                  {plan.planningText.trim() || "Sem planejamento registrado."}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
