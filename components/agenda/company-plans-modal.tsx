"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  ChevronRight,
  Clock,
  MapPin,
  NotebookPen,
  UserRound,
  Users,
} from "lucide-react";
import type { PlanEvent, PlanGroup } from "@/lib/planning";
import {
  cn,
  formatDateShort,
  formatTime,
  initials,
  toDateKey,
} from "@/lib/utils";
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
  initialGroupId?: string | null;
}

export function CompanyPlansModal({
  open,
  onOpenChange,
  companies,
  assistants,
  initialGroupId,
}: CompanyPlansModalProps) {
  const [group, setGroup] = useState<PlanGroup | null>(null);
  const [event, setEvent] = useState<PlanEvent | null>(null);
  const lastInit = useRef<string | null>(null);

  useEffect(() => {
    if (!open) {
      lastInit.current = null;
      return;
    }
    if (lastInit.current === (initialGroupId ?? null)) return;
    lastInit.current = initialGroupId ?? null;

    if (!initialGroupId) {
      setGroup(null);
      setEvent(null);
      return;
    }
    const found = [...companies, ...assistants].find(
      (g) => g.id === initialGroupId
    );
    setGroup(found ?? null);
    setEvent(null);
  }, [open, initialGroupId, companies, assistants]);

  const showBack = Boolean(group || event);

  const handleBack = () => {
    if (event) setEvent(null);
    else setGroup(null);
  };

  const title = group ? `${group.name} | Planejamento` : "Planejamento";

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          setGroup(null);
          setEvent(null);
        }
        onOpenChange(v);
      }}
    >
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0 sm:rounded-3xl">
        <DialogHeader className="flex flex-row items-center gap-2 border-b border-border/60 px-4 py-4 pr-12 text-left">
          {showBack ? (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Voltar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : null}
          <DialogTitle className="min-w-0 flex-1 truncate font-display text-lg">
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[72vh] overflow-y-auto p-4 sm:p-5">
          {event && group ? (
            <ActivityDetail event={event} />
          ) : group ? (
            <GroupItem group={group} onSelectEvent={setEvent} />
          ) : (
            <GroupsList
              companies={companies}
              assistants={assistants}
              onSelect={(g) => setGroup(g)}
            />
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

function GroupsList({
  companies,
  assistants,
  onSelect,
}: {
  companies: PlanGroup[];
  assistants: PlanGroup[];
  onSelect: (group: PlanGroup) => void;
}) {
  if (companies.length === 0 && assistants.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhuma companhia ou liderança sob sua responsabilidade.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {companies.length > 0 && (
        <section>
          <SectionTitle
            icon={<Building2 className="h-4 w-4" />}
            title="Companhias"
            accent="bg-brand-cyan"
          />
          <GroupList groups={companies} onSelect={onSelect} />
        </section>
      )}
      {assistants.length > 0 && (
        <section>
          <SectionTitle
            icon={<Users className="h-4 w-4" />}
            title="Coord. Assistentes"
            accent="bg-brand-magenta"
          />
          <GroupList groups={assistants} onSelect={onSelect} />
        </section>
      )}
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
  const consultants = group.subtitle.filter((s) => s !== "Coord. Assistente");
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

function GroupItem({
  group,
  onSelectEvent,
}: {
  group: PlanGroup;
  onSelectEvent: (event: PlanEvent) => void;
}) {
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
                <ActivityItem
                  key={event.id}
                  event={event}
                  onClick={() => onSelectEvent(event)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ActivityItem({
  event,
  onClick,
}: {
  event: PlanEvent;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-border/60 bg-card p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className="h-9 w-1 shrink-0 rounded-full"
        style={{ backgroundColor: event.color_code }}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold leading-tight">
          {event.title}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {formatTime(event.start_time)} · {event.location}
          </span>
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        {event.planned ? (
          <NotebookPen className="h-4 w-4 text-brand-green" />
        ) : (
          <WarningNotebook className="h-4 w-4" />
        )}
        <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
      </span>
    </button>
  );
}

function ActivityDetail({ event }: { event: PlanEvent }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold leading-tight text-foreground">
          {event.title}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatTime(event.start_time)}
          </span>
          <span className="text-border">•</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {event.location}
          </span>
          <span className="text-border">•</span>
          <SoftBadge
            color={activityTypeColor(event.is_separated ? "SEPARATED" : "JOINT")}
          >
            {activityTypeLabel(event.is_separated ? "SEPARATED" : "JOINT")}
          </SoftBadge>
        </div>
      </div>

      <div className="space-y-3">
        {event.plans.map((plan) => (
          <div
            key={plan.consultantIndex}
            className="overflow-hidden rounded-2xl border border-border/60 bg-card"
          >
            <div className="flex items-center gap-2.5 border-b border-border/50 bg-muted/30 px-3.5 py-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full brand-gradient text-[11px] font-bold text-brand-ink">
                {initials(plan.consultantName)}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                {plan.consultantName}
              </span>
              {plan.isCompleted ? (
                <NotebookPen className="h-4 w-4 shrink-0 text-brand-green" />
              ) : (
                <WarningNotebook className="h-4 w-4 shrink-0" />
              )}
            </div>
            <p className="whitespace-pre-wrap break-words px-3.5 py-3 text-sm leading-relaxed">
              {plan.planningText.trim() || (
                <span className="text-muted-foreground">
                  Sem planejamento registrado.
                </span>
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
