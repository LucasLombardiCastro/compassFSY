"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  MapPin,
  Shirt,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { RefreshButton } from "@/components/shared/refresh-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AgendaLegend } from "@/features/agenda/components/agenda-legend";
import { CheckInPresentationLink } from "@/features/agenda/components/check-in-presentation-link";
import { DayCarousel } from "@/features/agenda/components/day-carousel";
import { defaultDressCodeForDate } from "@/features/agenda/dress-code";
import { AgendaExport } from "@/features/agenda/export/agenda-export";
import { HandbookDialog } from "@/features/agenda/handbook/components/handbook-dialog";
import { resolveHandbookEntry } from "@/features/agenda/handbook/handbook";
import type { AgendaEventData } from "@/features/agenda/types";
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
  /** Day selected from another page (e.g. a dashboard day card). */
  initialDay?: string;
  /** Dress code by local date key (`YYYY-MM-DD`). */
  dressCodes?: Record<string, string>;
  /** Hidden in the public guest demo so handbook excerpts stay internal. */
  showHandbook?: boolean;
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
  initialDay,
  dressCodes = {},
  showHandbook = true,
}: AgendaViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("calendar");
  const [openId, setOpenId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [handbookEvent, setHandbookEvent] = useState<AgendaEventData | null>(
    null
  );
  const [saveSignal, setSaveSignal] = useState(0);
  const [direction, setDirection] = useState(1);
  const [pulseWarnings, setPulseWarnings] = useState(true);

  // Highlight unplanned activities for two seconds after the page loads.
  useEffect(() => {
    const timer = window.setTimeout(() => setPulseWarnings(false), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  // Derive from `events` (not a snapshot) so a manual refresh reflects the
  // latest planning written on another device.
  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const dateKeys = useMemo(() => {
    const keys = Array.from(
      new Set(events.map((e) => toDateKey(e.start_time)))
    ).sort();
    return keys;
  }, [events]);

  const [activeDay, setActiveDay] = useState<string>(() => {
    if (initialDay && dateKeys.includes(initialDay)) return initialDay;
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

  const openHandbook = (event: AgendaEventData) => {
    // Ask every mounted plan editor to submit its dirty text before the
    // handbook panel covers the modal. The editor stays mounted underneath.
    setSaveSignal((current) => current + 1);
    setHandbookEvent(event);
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

      {events.length > 0 && (
        <DressCodeBanner
          dressCode={
            dressCodes[activeDay] ?? defaultDressCodeForDate(activeDay)
          }
        />
      )}

      {events.length === 0 ? (
        <p className="text-muted-foreground">
          Nenhuma atividade disponível para o seu perfil.
        </p>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="wait">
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
                  pulseWarnings={pulseWarnings}
                  onSelect={(event) => setSelectedEventId(event.id)}
                />
              ) : (
                <div className="grid gap-3">
                  {(eventsByDay.get(activeDay) ?? []).map((event, index) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      index={index}
                      consultants={consultants}
                      canEdit={canEdit}
                      pulseWarning={pulseWarnings}
                      open={openId === event.id}
                      saveSignal={saveSignal}
                      showHandbook={showHandbook}
                      onOpenHandbook={openHandbook}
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

      {events.length > 0 && <AgendaLegend />}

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
        saveSignal={saveSignal}
        showHandbook={showHandbook}
        onOpenHandbook={openHandbook}
        onOpenChange={(event) => setSelectedEventId(event?.id ?? null)}
      />

      {showHandbook && (
        <HandbookDialog
          event={handbookEvent}
          onClose={() => setHandbookEvent(null)}
        />
      )}
    </div>
  );
}

function EventDetailDialog({
  event,
  consultants,
  canEdit,
  saveSignal,
  showHandbook,
  onOpenHandbook,
  onOpenChange,
}: {
  event: AgendaEventData | null;
  consultants: string[];
  canEdit: boolean;
  saveSignal: number;
  showHandbook: boolean;
  onOpenHandbook: (event: AgendaEventData) => void;
  onOpenChange: (event: AgendaEventData | null) => void;
}) {
  const isCheckIn = event
    ? resolveHandbookEntry(event)?.id === "check-in"
    : false;

  return (
    <Dialog
      open={Boolean(event)}
      onOpenChange={(v) => {
        if (!v) onOpenChange(null);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[85dvh] max-w-md gap-0 overflow-y-auto overflow-x-hidden p-0 sm:rounded-3xl"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {event && (
          <>
            <DialogHeader className="flex flex-row items-start gap-2 space-y-0 border-b border-border/60 px-5 py-4 text-left">
              <div className="min-w-0 flex-1">
                <DialogTitle className="font-display text-lg leading-tight">
                  {event.title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Detalhes e planejamento da atividade.
                </DialogDescription>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
                  <span className="tabular-nums">
                    {formatTime(event.start_time)} –{" "}
                    {formatTime(event.end_time)}
                  </span>
                  <span className="select-none text-border">|</span>
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="break-words">{event.location}</span>
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {showHandbook && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onOpenHandbook(event)}
                    aria-label="Instruções do manual"
                    title="Instruções do manual"
                    className="h-9 w-9 shrink-0 rounded-full text-muted-foreground"
                  >
                    <BookOpen className="h-4 w-4" />
                  </Button>
                )}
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
            <div className="min-w-0 px-5 pb-4 pt-2">
              {showHandbook && isCheckIn && (
                <div className="mb-4">
                  <CheckInPresentationLink />
                </div>
              )}
              {canEdit ? (
                <EventPlanEditor
                  event={event}
                  consultants={consultants}
                  saveSignal={saveSignal}
                />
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

// 87.5% taller than the original 72px so each hour has more breathing room.
const HOUR_PX = 135;
const MIN_HOUR_PX = 80;
const MAX_HOUR_PX = 320;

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

function layoutDay(
  events: AgendaEventData[],
  hourPx: number
): PositionedEvent[] {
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
        top: ((start - rangeStart) / 60) * hourPx,
        height: Math.max(8, ((end - start) / 60) * hourPx),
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
  pulseWarnings,
  onSelect,
}: {
  events: AgendaEventData[];
  pulseWarnings: boolean;
  onSelect: (event: AgendaEventData) => void;
}) {
  const [hourPx, setHourPx] = useState(HOUR_PX);
  const containerRef = useRef<HTMLDivElement>(null);
  const pinchRef = useRef<{ distance: number; hourPx: number } | null>(null);
  const hourPxRef = useRef(hourPx);
  hourPxRef.current = hourPx;

  // Pinch to zoom the hour scale on touch devices. One finger still scrolls.
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const distance = (touches: TouchList) => {
      const first = touches[0];
      const second = touches[1];
      if (!first || !second) return 0;
      return Math.hypot(
        first.clientX - second.clientX,
        first.clientY - second.clientY
      );
    };

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 2) return;
      const startDistance = distance(event.touches);
      if (startDistance === 0) return;
      pinchRef.current = {
        distance: startDistance,
        hourPx: hourPxRef.current,
      };
    };

    const onTouchMove = (event: TouchEvent) => {
      const pinch = pinchRef.current;
      if (!pinch || event.touches.length !== 2) return;
      const currentDistance = distance(event.touches);
      if (currentDistance === 0) return;
      event.preventDefault();
      const next = pinch.hourPx * (currentDistance / pinch.distance);
      setHourPx(Math.min(MAX_HOUR_PX, Math.max(MIN_HOUR_PX, next)));
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (event.touches.length < 2) pinchRef.current = null;
    };

    node.addEventListener("touchstart", onTouchStart, { passive: true });
    node.addEventListener("touchmove", onTouchMove, { passive: false });
    node.addEventListener("touchend", onTouchEnd);
    node.addEventListener("touchcancel", onTouchEnd);

    return () => {
      node.removeEventListener("touchstart", onTouchStart);
      node.removeEventListener("touchmove", onTouchMove);
      node.removeEventListener("touchend", onTouchEnd);
      node.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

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
      positioned: layoutDay(events, hourPx),
    };
  }, [events, hourPx]);

  const totalHeight = ((rangeEnd - rangeStart) / 60) * hourPx;
  const hourMarks: number[] = [];
  for (let m = rangeStart; m <= rangeEnd; m += 60) hourMarks.push(m);

  return (
    <div ref={containerRef} className="flex w-full touch-pan-y">
      <div className="relative w-12 shrink-0" style={{ height: totalHeight }}>
        {hourMarks.map((m) => (
          <div
            key={m}
            className="absolute right-2 text-[10px] font-medium tabular-nums text-muted-foreground"
            style={{ top: ((m - rangeStart) / 60) * hourPx + 2 }}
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
            style={{ top: ((m - rangeStart) / 60) * hourPx }}
          />
        ))}
        {hourMarks.map((m) =>
          m + 30 < rangeEnd ? (
            <div
              key={`h30-${m}`}
              className="absolute inset-x-0 border-t border-dashed border-border/25"
              style={{ top: ((m + 30 - rangeStart) / 60) * hourPx }}
            />
          ) : null
        )}

        {positioned.map(({ event, col, cols, top, height }, index) => {
          const needsPlanning = event.requires_planning !== false;
          const done =
            needsPlanning &&
            event.plans.length > 0 &&
            event.plans.every((p) => p.isCompleted);
          // Very short events (e.g. 15 min meetings) only get one line, so
          // their block never spills over the next event.
          const compact = height < 44;
          return (
            <motion.button
              key={event.id}
              type="button"
              onClick={() => onSelect(event)}
              title={event.title}
              initial={{ opacity: 0, x: -32 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.18,
                delay: Math.min(index * 0.035, 0.3),
                ease: [0.22, 1, 0.36, 1],
              }}
              className={cn(
                "hover:shadow-pop group absolute overflow-hidden border-l-[3px] text-left transition-all hover:z-20 focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                compact ? "px-1.5" : "px-2 py-1"
              )}
              style={{
                top: top + 1,
                height: height - 2,
                left: `calc(${(col / cols) * 100}% + 2px)`,
                width: `calc(${100 / cols}% - 4px)`,
                borderLeftColor: event.color_code,
                backgroundColor: `${event.color_code}26`,
              }}
            >
              <span
                className={cn(
                  "flex w-full items-start justify-between gap-1",
                  compact && "h-full items-center"
                )}
              >
                <span
                  className={cn(
                    "block min-w-0 flex-1 truncate font-semibold text-foreground",
                    compact
                      ? "text-[11px] leading-none"
                      : "text-[13px] leading-tight"
                  )}
                >
                  {event.title}
                </span>
                {needsPlanning && !compact && (
                  <span
                    className={cn(
                      "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full",
                      pulseWarnings && "animate-warning-pulse"
                    )}
                    style={{ backgroundColor: done ? "#6DB344" : "#F68D2E" }}
                  />
                )}
              </span>
              {!compact && (
                <span className="mt-0.5 block truncate text-[11px] leading-tight text-muted-foreground">
                  {formatTime(event.start_time)} · {event.location}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function DressCodeBanner({ dressCode }: { dressCode: string }) {
  if (!dressCode) return null;

  return (
    <p className="flex items-center justify-center gap-1.5 text-center text-sm text-muted-foreground">
      <Shirt className="h-4 w-4 shrink-0" aria-hidden />
      <span>
        <span className="font-semibold text-foreground">Roupa:</span>{" "}
        {dressCode}
      </span>
    </p>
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
  index,
  consultants,
  canEdit,
  open,
  pulseWarning,
  saveSignal,
  showHandbook,
  onOpenHandbook,
  onToggle,
}: {
  event: AgendaEventData;
  index: number;
  consultants: string[];
  canEdit: boolean;
  open: boolean;
  pulseWarning: boolean;
  saveSignal: number;
  showHandbook: boolean;
  onOpenHandbook: (event: AgendaEventData) => void;
  onToggle: () => void;
}) {
  const needsPlanning = event.requires_planning !== false;

  return (
    <motion.div
      initial={{ opacity: 0, x: -36 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.2,
        delay: Math.min(index * 0.04, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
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
              <EventSummary event={event} pulseWarning={pulseWarning} />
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
                        saveSignal={saveSignal}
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

          {(showHandbook || (needsPlanning && canEdit)) && (
            <div
              className={cn(
                "mt-2 flex items-center gap-2",
                needsPlanning && open && "justify-center",
                !needsPlanning && "justify-end"
              )}
            >
              {needsPlanning &&
                canEdit &&
                (open ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggle}
                    className="h-8 w-8 rounded-full text-muted-foreground"
                    title="Recolher"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToggle}
                    className="flex-1 rounded-full"
                  >
                    Planejar atividade
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                ))}

              {showHandbook && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenHandbook(event)}
                  className="shrink-0 gap-1.5 rounded-full"
                >
                  <BookOpen className="h-4 w-4" />
                  Manual
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
