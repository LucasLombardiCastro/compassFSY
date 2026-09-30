"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  MapPin,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";

import type { AgendaEventData } from "@/app/(app)/agenda/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DayCarousel } from "@/features/agenda/components/day-carousel";
import { AgendaExport } from "@/features/agenda/export/agenda-export";
import { CompanyPlansModal } from "@/features/planning/components/company-plans-modal";
import {
  EventPlanEditor,
  EventSummary,
  NoPlanningSummary,
} from "@/features/planning/components/event-plan-editor";
import type { PlanGroup } from "@/features/planning/planning";
import { cn, formatTime, toDateKey } from "@/lib/utils";

interface AgendaViewProps {
  userType: "company" | "profile";
  consultants: string[];
  events: AgendaEventData[];
  canEdit?: boolean;
  companies?: PlanGroup[];
  assistants?: PlanGroup[];
  companyName?: string;
  assistantNames?: string[];
}

type ViewMode = "calendar" | "cards";

export function AgendaView({
  consultants,
  events,
  canEdit = true,
  companies,
  assistants,
  companyName,
  assistantNames,
}: AgendaViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("calendar");
  const [openId, setOpenId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<AgendaEventData | null>(
    null
  );
  const [direction, setDirection] = useState(1);

  const dateKeys = useMemo(() => {
    const keys = Array.from(
      new Set(events.map((e) => toDateKey(e.start_time)))
    ).sort();
    return keys;
  }, [events]);

  const [activeDay, setActiveDay] = useState<string>(() => {
    const saturday = dateKeys.find(
      (k) => new Date(`${k}T12:00:00`).getDay() === 6
    );
    return saturday ?? dateKeys[0] ?? "";
  });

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

  const activeIndex = dateKeys.indexOf(activeDay);

  const goToDay = (next: string) => {
    setDirection(dateKeys.indexOf(next) >= activeIndex ? 1 : -1);
    setActiveDay(next);
  };

  return (
    <div className="space-y-6">
      {events.length > 0 && (
        <DayCarousel
          days={dateKeys}
          value={activeDay}
          onChange={goToDay}
          className="w-full"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {events.length > 0 && (
            <ViewToggle viewMode={viewMode} onChange={setViewMode} />
          )}
        </div>
        <div className="flex items-center gap-2">
          {events.length > 0 && (
            <AgendaExport
              events={events}
              consultants={consultants}
              companies={companies ?? []}
              assistants={assistants ?? []}
              companyName={companyName}
              assistantNames={assistantNames}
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
              Companhias
            </Button>
          )}
        </div>
      </div>

      {events.length === 0 ? (
        <p className="text-muted-foreground">
          Nenhuma atividade disponível para o seu perfil.
        </p>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeDay}
              initial={{ opacity: 0, x: direction * 26 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -26 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {viewMode === "calendar" ? (
                <DayCalendar
                  events={eventsByDay.get(activeDay) ?? []}
                  onSelect={setSelectedEvent}
                />
              ) : (
                <div className="grid gap-3">
                  {(eventsByDay.get(activeDay) ?? []).map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      consultants={consultants}
                      canEdit={canEdit}
                      open={openId === event.id}
                      onToggle={() =>
                        setOpenId((cur) => (cur === event.id ? null : event.id))
                      }
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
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

      <EventDetailDialog
        event={selectedEvent}
        consultants={consultants}
        canEdit={canEdit}
        onOpenChange={setSelectedEvent}
      />
    </div>
  );
}

function EventDetailDialog({
  event,
  consultants,
  canEdit,
  onOpenChange,
}: {
  event: AgendaEventData | null;
  consultants: string[];
  canEdit: boolean;
  onOpenChange: (event: AgendaEventData | null) => void;
}) {
  return (
    <Dialog
      open={Boolean(event)}
      onOpenChange={(v) => {
        if (!v) onOpenChange(null);
      }}
    >
      <DialogContent
        className="max-h-[85dvh] max-w-md gap-0 overflow-y-auto p-0 sm:rounded-3xl"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {event && (
          <>
            <DialogHeader className="border-b border-border/60 px-5 py-4 pr-12 text-left">
              <DialogTitle className="font-display text-lg leading-tight">
                {event.title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Detalhes e planejamento da atividade.
              </DialogDescription>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
                <span className="tabular-nums">
                  {formatTime(event.start_time)} – {formatTime(event.end_time)}
                </span>
                <span className="select-none text-border">|</span>
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{event.location}</span>
                </span>
              </p>
            </DialogHeader>
            <div className="px-5 pb-4 pt-2">
              {canEdit ? (
                <EventPlanEditor event={event} consultants={consultants} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Somente visualização.
                </p>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

const HOUR_PX = 72;

function timeToMinutes(date: string) {
  const d = new Date(date);
  return d.getHours() * 60 + d.getMinutes();
}

interface PositionedEvent {
  event: AgendaEventData;
  col: number;
  cols: number;
  top: number;
  height: number;
}

function layoutDay(events: AgendaEventData[]): PositionedEvent[] {
  const sorted = [...events].sort(
    (a, b) =>
      timeToMinutes(a.start_time) - timeToMinutes(b.start_time) ||
      timeToMinutes(a.end_time) - timeToMinutes(b.end_time)
  );

  const first = sorted[0];
  if (!first) return [];

  const rangeStart = Math.floor(timeToMinutes(first.start_time) / 60) * 60;

  const positioned: PositionedEvent[] = [];
  let cluster: AgendaEventData[] = [];
  let clusterEnd = -1;

  const flush = () => {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    const colOf = new Map<string, number>();
    for (const e of cluster) {
      const start = timeToMinutes(e.start_time);
      const end = timeToMinutes(e.end_time);
      let col = colEnds.findIndex((colEnd) => colEnd <= start);
      if (col === -1) {
        col = colEnds.length;
        colEnds.push(end);
      } else {
        colEnds[col] = end;
      }
      colOf.set(e.id, col);
    }
    const cols = colEnds.length;
    for (const e of cluster) {
      const start = timeToMinutes(e.start_time);
      const end = timeToMinutes(e.end_time);
      positioned.push({
        event: e,
        col: colOf.get(e.id) ?? 0,
        cols,
        top: ((start - rangeStart) / 60) * HOUR_PX,
        height: Math.max(24, ((end - start) / 60) * HOUR_PX),
      });
    }
    cluster = [];
    clusterEnd = -1;
  };

  for (const event of sorted) {
    const start = timeToMinutes(event.start_time);
    if (cluster.length > 0 && start >= clusterEnd) flush();
    cluster.push(event);
    clusterEnd = Math.max(clusterEnd, timeToMinutes(event.end_time));
  }
  flush();

  return positioned;
}

function DayCalendar({
  events,
  onSelect,
}: {
  events: AgendaEventData[];
  onSelect: (event: AgendaEventData) => void;
}) {
  const { rangeStart, rangeEnd, positioned } = useMemo(() => {
    if (events.length === 0) {
      return { rangeStart: 7 * 60, rangeEnd: 24 * 60, positioned: [] };
    }
    let min = Infinity;
    let max = -Infinity;
    for (const e of events) {
      min = Math.min(min, timeToMinutes(e.start_time));
      max = Math.max(max, timeToMinutes(e.end_time));
    }
    return {
      rangeStart: Math.floor(min / 60) * 60,
      rangeEnd: Math.min(24 * 60, Math.ceil(max / 60) * 60),
      positioned: layoutDay(events),
    };
  }, [events]);

  const totalHeight = ((rangeEnd - rangeStart) / 60) * HOUR_PX;
  const hourMarks: number[] = [];
  for (let m = rangeStart; m <= rangeEnd; m += 60) hourMarks.push(m);

  return (
    <div className="flex w-full">
      <div className="relative w-12 shrink-0" style={{ height: totalHeight }}>
        {hourMarks.map((m) => (
          <div
            key={m}
            className="absolute right-2 text-[10px] font-medium tabular-nums text-muted-foreground"
            style={{ top: ((m - rangeStart) / 60) * HOUR_PX + 2 }}
          >
            {m >= 24 * 60
              ? "24:00"
              : `${String(Math.floor(m / 60)).padStart(2, "0")}:00`}
          </div>
        ))}
      </div>

      <div className="relative flex-1" style={{ height: totalHeight }}>
        {hourMarks.map((m) => (
          <div
            key={`h-${m}`}
            className="absolute inset-x-0 border-t border-border/50"
            style={{ top: ((m - rangeStart) / 60) * HOUR_PX }}
          />
        ))}
        {hourMarks.map((m) =>
          m + 30 < rangeEnd ? (
            <div
              key={`h30-${m}`}
              className="absolute inset-x-0 border-t border-dashed border-border/25"
              style={{ top: ((m + 30 - rangeStart) / 60) * HOUR_PX }}
            />
          ) : null
        )}

        {positioned.map(({ event, col, cols, top, height }) => {
          const needsPlanning = event.requires_planning !== false;
          const done =
            needsPlanning &&
            event.plans.length > 0 &&
            event.plans.every((p) => p.isCompleted);
          return (
            <button
              key={event.id}
              type="button"
              onClick={() => onSelect(event)}
              title={event.title}
              className="hover:shadow-pop group absolute overflow-hidden border-l-[3px] px-2 py-1 text-left transition-all hover:z-20 focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{
                top: top + 1,
                height: height - 2,
                left: `calc(${(col / cols) * 100}% + 2px)`,
                width: `calc(${100 / cols}% - 4px)`,
                borderLeftColor: event.color_code,
                backgroundColor: `${event.color_code}26`,
              }}
            >
              <span className="flex w-full items-start justify-between gap-1">
                <span className="block min-w-0 flex-1 truncate text-[11.5px] font-semibold leading-tight text-brand-ink">
                  {event.title}
                </span>
                {needsPlanning && (
                  <span
                    className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: done ? "#6DB344" : "#F68D2E" }}
                  />
                )}
              </span>
              <span className="mt-0.5 block truncate text-[10px] leading-tight text-muted-foreground">
                {formatTime(event.start_time)} · {event.location}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ViewToggle({
  viewMode,
  onChange,
}: {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-muted p-1">
      <Button
        variant={viewMode === "calendar" ? "secondary" : "ghost"}
        size="icon"
        onClick={() => onChange("calendar")}
        title="Calendário"
        className="rounded-full"
      >
        <CalendarDays className="h-4 w-4" />
      </Button>
      <Button
        variant={viewMode === "cards" ? "secondary" : "ghost"}
        size="icon"
        onClick={() => onChange("cards")}
        title="Blocos"
        className="rounded-full"
      >
        <LayoutGrid className="h-4 w-4" />
      </Button>
    </div>
  );
}

function EventCard({
  event,
  consultants,
  canEdit,
  open,
  onToggle,
}: {
  event: AgendaEventData;
  consultants: string[];
  canEdit: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const needsPlanning = event.requires_planning !== false;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="min-w-0"
    >
      <Card
        className={cn(
          "relative overflow-hidden transition-shadow",
          !needsPlanning
            ? "shadow-soft border-border/60"
            : open
              ? "shadow-pop border-border/60"
              : "shadow-soft hover:shadow-pop border-border/60"
        )}
      >
        <span
          className={cn(
            "absolute inset-y-0 left-0 w-[3px]",
            !needsPlanning && "opacity-50"
          )}
          style={{ backgroundColor: event.color_code }}
        />
        <CardContent className="relative p-3.5 pl-4">
          {needsPlanning ? (
            <button
              type="button"
              onClick={onToggle}
              className="w-full text-left"
            >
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
                      <EventPlanEditor
                        event={event}
                        consultants={consultants}
                      />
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
