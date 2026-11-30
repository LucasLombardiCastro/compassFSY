"use client";

import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  FileDown,
  LayoutGrid,
  LogOut,
  MapPin,
  NotebookPen,
  Shirt,
  Sun,
} from "lucide-react";
import { useState } from "react";

import { FsyLogo } from "@/components/shared/brand-logos";
import { WarningNotebook } from "@/components/shared/warning-notebook";
import { AGENDA_WINDOW_EVENTS } from "@/features/marketing/content";
import { cn } from "@/lib/utils";

const TONES = {
  orange: "bg-brand-orange",
  cyan: "bg-brand-cyan",
  green: "bg-brand-green",
  magenta: "bg-brand-magenta",
} as const;

const DAYS = [
  { weekday: "SEX", day: "05", active: true },
  { weekday: "SÁB", day: "06", active: false },
  { weekday: "DOM", day: "07", active: false },
  { weekday: "SEG", day: "08", active: false },
  { weekday: "TER", day: "09", active: false },
  { weekday: "QUA", day: "10", active: false },
] as const;

const LEGEND = [
  { label: "Devocionais", dot: "bg-brand-cyan" },
  { label: "Logística", dot: "bg-brand-orange" },
  { label: "Equipe", dot: "bg-brand-green" },
  { label: "Jovens", dot: "bg-brand-magenta" },
] as const;

type WindowEvent = (typeof AGENDA_WINDOW_EVENTS)[number];

export function AgendaWindowPreview() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="shadow-pop mt-8 overflow-hidden rounded-xl border border-border/70 bg-background">
      <div className="flex h-9 items-center gap-2 border-b border-border/60 bg-muted/60 px-3">
        <div aria-hidden className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
        </div>
        <p className="flex-1 truncate text-center text-[10px] font-medium text-muted-foreground">
          Compass FSY · Agenda
        </p>
        <span aria-hidden className="w-9" />
      </div>

      <div className="bg-background p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="shadow-soft flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white">
              <FsyLogo className="w-3.5" />
            </span>
            <span className="truncate text-[10px] tracking-tight sm:text-[11px]">
              <span className="font-extrabold">Compass FSY</span>{" "}
              <span className="font-light text-muted-foreground">Campinas</span>
            </span>
            <nav className="hidden items-center gap-0.5 sm:flex">
              <span className="px-2 py-1 text-[10px] text-muted-foreground">
                Dashboard
              </span>
              <span className="relative px-2 py-1 text-[10px] font-semibold">
                Agenda
                <span className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-brand-yellow" />
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-1">
            <span className="rounded-full bg-brand-yellow/40 px-2 py-1 text-[8px] font-bold text-foreground">
              Visitante
            </span>
            <span
              aria-hidden
              className="hidden h-6 w-6 items-center justify-center rounded-full text-muted-foreground sm:flex"
            >
              <Sun className="h-3 w-3" />
            </span>
            <span
              aria-hidden
              className="hidden h-6 w-6 items-center justify-center rounded-full text-muted-foreground sm:flex"
            >
              <LogOut className="h-3 w-3" />
            </span>
          </div>
        </div>

        <div className="shadow-soft mt-3 grid grid-cols-6 gap-1 rounded-xl border border-border/60 bg-card/80 p-1">
          {DAYS.map((day) => (
            <span
              key={day.day}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5",
                day.active
                  ? "shadow-pop bg-brand-cyanStrong text-white"
                  : "text-foreground"
              )}
            >
              <span
                className={cn(
                  "text-[7px] font-semibold uppercase leading-none tracking-wider",
                  day.active ? "text-white/85" : "text-muted-foreground"
                )}
              >
                {day.weekday}
              </span>
              <span className="font-display text-[10px] font-bold tabular-nums leading-none">
                {day.day}
              </span>
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 rounded-full bg-muted p-0.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground">
              <CalendarDays className="h-3 w-3" />
            </span>
            <span className="shadow-soft flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <LayoutGrid className="h-3 w-3" />
            </span>
          </div>
          <span className="inline-flex h-6 items-center gap-1 rounded-full border border-border bg-background px-2 text-[8px] font-semibold text-muted-foreground sm:text-[9px]">
            <FileDown className="h-3 w-3" />
            Baixar PDF
          </span>
        </div>

        <p className="mt-2 flex items-center justify-center gap-1 text-[8px] text-muted-foreground sm:text-[9px]">
          <Shirt className="h-3 w-3 shrink-0" />
          <span>
            <span className="font-semibold text-foreground">Roupa:</span> Traje
            esportivo
          </span>
        </p>

        <div className="mt-2.5 space-y-2">
          {AGENDA_WINDOW_EVENTS.map((event) => {
            const open = openId === event.id;
            const panelId = `agenda-window-${event.id}`;
            const summary = <EventSummary event={event} />;

            return (
              <div
                key={event.id}
                className="shadow-soft hover:shadow-pop relative overflow-hidden rounded-lg border border-border/60 bg-card transition-all duration-200 hover:-translate-y-0.5"
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-0 left-0 w-[3px]",
                    TONES[event.tone]
                  )}
                />
                <div className="p-2.5 pl-3.5">
                  {event.noPlanning ? (
                    summary
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : event.id)}
                      aria-expanded={open}
                      aria-controls={panelId}
                      className="w-full text-left"
                    >
                      {summary}
                    </button>
                  )}

                  {!event.noPlanning && (
                    <>
                      <div className="mt-1.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setOpenId(open ? null : event.id)}
                          aria-expanded={open}
                          aria-controls={panelId}
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-[8px] font-semibold text-muted-foreground transition-colors hover:bg-muted sm:text-[9px]"
                        >
                          {open
                            ? "Recolher"
                            : event.completed
                              ? "Ver plano"
                              : "Planejar atividade"}
                          {open ? (
                            <ChevronUp className="h-2.5 w-2.5" />
                          ) : (
                            <ChevronDown className="h-2.5 w-2.5" />
                          )}
                        </button>
                      </div>

                      <div
                        id={panelId}
                        aria-hidden={!open}
                        className={cn(
                          "grid transition-all duration-300 ease-out",
                          open
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        )}
                      >
                        <div className="overflow-hidden">
                          <div className="mt-2 space-y-1.5 border-t border-border/60 pt-2">
                            <div className="flex items-center gap-1.5">
                              <span className="h-1 w-1 rounded-full bg-brand-magenta" />
                              <span className="text-[8px] font-semibold text-muted-foreground">
                                Planejamento
                              </span>
                            </div>
                            <div className="min-h-9 rounded-md border border-input bg-background px-2 py-1.5 text-[9px] leading-relaxed text-muted-foreground sm:text-[10px]">
                              {event.planText ||
                                "Descreva o planejamento desta atividade"}
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[8px] font-medium text-muted-foreground">
                                <span
                                  className={cn(
                                    "flex h-3.5 w-3.5 items-center justify-center rounded-sm border",
                                    event.completed
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "border-input"
                                  )}
                                >
                                  {event.completed && (
                                    <Check className="h-2.5 w-2.5" />
                                  )}
                                </span>
                                {event.completed
                                  ? "Atividade planejada"
                                  : "Marcar como planejada"}
                              </span>
                              <span className="inline-flex h-5 items-center gap-1 rounded-full bg-brand-ink px-2 text-[8px] font-semibold text-white">
                                <Check className="h-2.5 w-2.5" />
                                Salvar
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/60 pt-2 text-[8px] text-muted-foreground">
          <span className="font-semibold uppercase tracking-wide">Legenda</span>
          {LEGEND.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1">
              <span className={cn("h-1.5 w-1.5 rounded-full", item.dot)} />
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function EventSummary({ event }: { event: WindowEvent }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="font-display text-[11px] font-semibold leading-tight sm:text-xs">
            {event.title}
          </p>
          {event.noPlanning && (
            <span className="rounded-full bg-muted-foreground/10 px-1.5 py-0.5 text-[7px] font-semibold uppercase tracking-wide text-muted-foreground">
              Sem planejamento
            </span>
          )}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[9px] text-muted-foreground sm:text-[10px]">
          <span>
            {event.time} – {event.endTime}
          </span>
          <span className="select-none text-border">|</span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="h-2.5 w-2.5 shrink-0" />
            <span className="break-words">{event.location}</span>
          </span>
        </p>
      </div>
      <div className="flex shrink-0 items-center">
        {event.noPlanning ? null : event.completed ? (
          <NotebookPen className="h-4 w-4 text-brand-green" />
        ) : (
          <WarningNotebook className="h-4 w-4" />
        )}
      </div>
    </div>
  );
}
