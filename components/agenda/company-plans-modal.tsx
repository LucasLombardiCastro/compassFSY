"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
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
import { WarningNotebook } from "@/components/warning-notebook";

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
  const [selected, setSelected] = useState<PlanGroup | null>(null);

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) setSelected(null);
        onOpenChange(v);
      }}
    >
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0 sm:rounded-3xl">
        <DialogHeader className="border-b border-border/60 px-6 py-5 pr-14">
          <DialogTitle className="font-display text-xl">
            {selected ? selected.name : "Planejamento"}
          </DialogTitle>
        </DialogHeader>

        {selected && (
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute right-14 top-3.5 flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar
          </button>
        )}

        <div className="max-h-[70vh] overflow-y-auto p-6">
          {selected ? (
            <GroupItem group={selected} />
          ) : companies.length === 0 && assistants.length === 0 ? (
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
                  <GroupList groups={companies} onSelect={setSelected} />
                </section>
              )}
              {assistants.length > 0 && (
                <section>
                  <SectionTitle
                    icon={<Users className="h-4 w-4" />}
                    title="Coord. Assistentes"
                    accent="bg-brand-magenta"
                  />
                  <GroupList groups={assistants} onSelect={setSelected} />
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

function GroupList({
  groups,
  onSelect,
}: {
  groups: PlanGroup[];
  onSelect: (group: PlanGroup) => void;
}) {
  return (
    <div className="space-y-2">
      {groups.map((group) => (
        <button
          key={group.id}
          type="button"
          onClick={() => onSelect(group)}
          className="flex w-full items-center gap-2.5 rounded-2xl border border-border/60 p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-cyan/25">
            {group.subtitle.includes("Coord. Assistente") ? (
              <UserRound className="h-4 w-4" />
            ) : (
              <Building2 className="h-4 w-4" />
            )}
          </span>
          <span className="min-w-0 flex-1">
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
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" />
        </button>
      ))}
    </div>
  );
}

function GroupInfo({ group }: { group: PlanGroup }) {
  const consultants = group.subtitle.filter(
    (s) => s !== "Coord. Assistente"
  );
  const scripture = group.scripture?.trim();

  if (consultants.length === 0 && !scripture) return null;

  return (
    <div className="rounded-2xl border border-border/50 bg-muted/30 px-3.5 py-3">
      {consultants.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wide text-brand-cyanStrong">
            <UserRound className="h-3 w-3" />
            Consultores
          </span>
          {consultants.map((name, i) => (
            <span key={name} className="inline-flex items-center gap-1.5">
              {i > 0 && <span className="text-border">•</span>}
              {name}
            </span>
          ))}
        </div>
      )}
      {scripture && (
        <p className="mt-1.5 flex items-start gap-1.5 text-xs italic leading-relaxed text-muted-foreground">
          <BookOpen className="mt-0.5 h-3 w-3 shrink-0 -scale-x-100" />
          <span>“{scripture}”</span>
        </p>
      )}
    </div>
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
      <GroupInfo group={group} />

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
            <WarningNotebook className="h-4 w-4" />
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
          <SoftBadge
            color={activityTypeColor(event.is_separated ? "SEPARATED" : "JOINT")}
          >
            {activityTypeLabel(event.is_separated ? "SEPARATED" : "JOINT")}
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
                    <WarningNotebook className="h-3.5 w-3.5" />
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
