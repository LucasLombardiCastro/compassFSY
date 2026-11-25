"use client";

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
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { RefreshButton } from "@/components/shared/refresh-button";
import { WarningNotebook } from "@/components/shared/warning-notebook";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DayCarousel } from "@/features/agenda/components/day-carousel";
import { PersonCarousel } from "@/features/planning/components/person-carousel";
import type { PlanEvent, PlanGroup } from "@/features/planning/planning";
import { activityTypeColor, activityTypeLabel } from "@/lib/constants";
import { cn, formatTime, initials, toDateKey } from "@/lib/utils";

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
  const [groupId, setGroupId] = useState<string | null>(null);
  const [eventId, setEventId] = useState<string | null>(null);
  // Kept here (instead of inside GroupItem) so opening an activity and pressing
  // "Voltar" returns to the day the user was browsing, not the first day.
  const [day, setDay] = useState<string | null>(null);
  const lastInit = useRef<string | null>(null);

  // Groups/events are derived from props so a `router.refresh()` (the modal's
  // refresh button) instantly reflects planning written on another device.
  const allGroups = useMemo(
    () => [...companies, ...assistants],
    [companies, assistants]
  );
  const group = useMemo(
    () => allGroups.find((g) => g.id === groupId) ?? null,
    [allGroups, groupId]
  );
  const event = useMemo(
    () => group?.events.find((e) => e.id === eventId) ?? null,
    [group, eventId]
  );

  useEffect(() => {
    if (!open) {
      lastInit.current = null;
      return;
    }
    if (lastInit.current === (initialGroupId ?? null)) return;
    lastInit.current = initialGroupId ?? null;
    setGroupId(initialGroupId ?? null);
    setEventId(null);
    setDay(null);
  }, [open, initialGroupId]);

  const showBack = Boolean(group || event);

  const handleBack = () => {
    if (event) {
      // Keep `day` so returning from the activity restores the last day seen.
      setEventId(null);
      return;
    }
    setGroupId(null);
    setDay(null);
  };

  const title = group ? `${group.name} | Planejamento` : "Planejamento";

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          setGroupId(null);
          setEventId(null);
          setDay(null);
        }
        onOpenChange(v);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-w-2xl gap-0 overflow-hidden p-0 sm:rounded-3xl"
      >
        <DialogHeader className="flex flex-row items-center gap-2 space-y-0 border-b border-border/60 px-4 py-4 text-left">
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
          <DialogTitle className="min-w-0 flex-1 break-words font-display text-lg">
            {title}
          </DialogTitle>
          <div className="flex shrink-0 items-center gap-1">
            <RefreshButton />
            <DialogClose asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Fechar"
                title="Fechar"
                className="h-9 w-9 shrink-0 rounded-full text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogClose>
          </div>
        </DialogHeader>

        <div className="max-h-[72dvh] min-w-0 overflow-y-auto p-4 sm:p-5">
          {event && group ? (
            <ActivityDetail key={event.id} event={event} />
          ) : group ? (
            <GroupItem
              group={group}
              day={day}
              onDayChange={setDay}
              onSelectEvent={(e) => setEventId(e.id)}
            />
          ) : (
            <GroupsList
              companies={companies}
              assistants={assistants}
              onSelect={(g) => {
                setDay(null);
                setGroupId(g.id);
              }}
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
      <h3
        className={cn(
          "font-display text-sm font-bold uppercase tracking-widest text-muted-foreground",
          title === "CAs" && "normal-case"
        )}
      >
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
            title="CAs"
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
            {group.subtitle.includes("CAs") ? (
              <UserRound className="h-4 w-4" />
            ) : (
              <Building2 className="h-4 w-4" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display font-semibold">
              {group.name}
            </span>
            {group.subtitle.filter((s) => s !== "CAs").length > 0 && (
              <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-normal text-muted-foreground">
                {group.subtitle
                  .filter((s) => s !== "CAs")
                  .slice(0, 5)
                  .map((name) => (
                    <span key={name} className="inline-flex items-center gap-1">
                      <UserRound className="h-3 w-3" />
                      {name}
                    </span>
                  ))}
                {group.subtitle.filter((s) => s !== "CAs").length > 5 && (
                  <span>
                    +{group.subtitle.filter((s) => s !== "CAs").length - 5}
                  </span>
                )}
              </span>
            )}
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" />
        </button>
      ))}
    </div>
  );
}

function GroupInfo({ group }: { group: PlanGroup }) {
  const consultants = group.subtitle.filter((s) => s !== "CAs");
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
  day,
  onDayChange,
  onSelectEvent,
}: {
  group: PlanGroup;
  day: string | null;
  onDayChange: (day: string) => void;
  onSelectEvent: (event: PlanEvent) => void;
}) {
  const dateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const e of group.events) keys.add(toDateKey(e.start_time));
    return Array.from(keys).sort();
  }, [group.events]);

  const activeDay = day && dateKeys.includes(day) ? day : (dateKeys[0] ?? "");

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

      <DayCarousel days={dateKeys} value={activeDay} onChange={onDayChange} />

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
      className="flex w-full items-start gap-3 rounded-2xl border border-border/60 bg-card p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className="mt-0.5 h-9 w-1 shrink-0 rounded-full"
        style={{ backgroundColor: event.color_code }}
      />
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-semibold leading-tight">
          {event.title}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="min-w-0 break-words">
            {formatTime(event.start_time)} · {event.location}
          </span>
        </span>
      </span>
      <span className="mt-0.5 flex shrink-0 items-center gap-1.5">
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
  const [activeConsultant, setActiveConsultant] = useState(
    () => event.plans[0]?.consultantIndex ?? 0
  );

  const activePlan =
    event.plans.find((p) => p.consultantIndex === activeConsultant) ??
    event.plans[0];

  // Separated activities show one person at a time; the carousel picks who.
  const visiblePlans =
    event.is_separated && activePlan ? [activePlan] : event.plans;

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
          <Badge
            color={activityTypeColor(
              event.is_separated ? "SEPARATED" : "JOINT"
            )}
          >
            {activityTypeLabel(event.is_separated ? "SEPARATED" : "JOINT")}
          </Badge>
        </div>
      </div>

      {event.is_separated && event.plans.length > 0 && (
        <PersonCarousel
          people={event.plans.map((plan) => ({
            consultantIndex: plan.consultantIndex,
            name: plan.consultantName,
            done: plan.isCompleted,
          }))}
          value={activePlan?.consultantIndex ?? activeConsultant}
          onChange={setActiveConsultant}
        />
      )}

      <div className="space-y-3">
        {visiblePlans.map((plan) => (
          <div
            key={plan.consultantIndex}
            className="overflow-hidden rounded-2xl border border-border/60 bg-card"
          >
            <div className="flex items-center gap-2.5 border-b border-border/50 bg-muted/30 px-3.5 py-2.5">
              <span className="brand-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-brand-ink">
                {initials(plan.consultantName)}
              </span>
              <span className="min-w-0 flex-1 break-words text-sm font-semibold">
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
