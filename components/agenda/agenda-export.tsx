"use client";

import { FileDown, MapPin } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import type { AgendaEventData } from "@/app/agenda/page";
import { Button } from "@/components/ui/button";
import loginLogoSrc from "@/img/loginLogo.png";
import { activityTypeLabel, eventActivityType } from "@/lib/constants";
import type { PlanGroup } from "@/lib/planning";
import { formatDateLong, formatTime, toDateKey } from "@/lib/utils";

interface AgendaExportProps {
  events: AgendaEventData[];
  consultants: string[];
  companies?: PlanGroup[];
  assistants?: PlanGroup[];
  companyName?: string;
  assistantNames?: string[];
}

interface PlanLine {
  name: string;
  text: string;
  done: boolean;
}

function planLines(event: AgendaEventData, consultants: string[]): PlanLine[] {
  if (event.requires_planning === false) return [];

  if (event.is_separated && consultants.length > 0) {
    return event.plans
      .slice()
      .sort((a, b) => a.consultantIndex - b.consultantIndex)
      .map((p) => ({
        name:
          consultants[p.consultantIndex - 1] ??
          `Consultor ${p.consultantIndex}`,
        text: p.planningText,
        done: p.isCompleted,
      }));
  }

  const plan = event.plans.find((p) => p.consultantIndex === 0);
  return [
    {
      name: "Planejamento",
      text: plan?.planningText ?? "",
      done: plan?.isCompleted ?? false,
    },
  ];
}

export function AgendaExport({
  events,
  consultants,
  companies = [],
  assistants = [],
  companyName,
  assistantNames = [],
}: AgendaExportProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const handlePrint = () => {
    toast.info("Na janela de impressão, escolha “Salvar como PDF”.", {
      duration: 6000,
    });
    const previous = document.title;
    document.title = "Compass FSY 2027 — Agenda de Atividades";
    window.setTimeout(() => {
      window.print();
      document.title = previous;
    }, 350);
  };

  return (
    <>
      <Button
        variant="outline"
        size="touch"
        onClick={handlePrint}
        className="gap-2 rounded-full border-brand-orange/40 bg-brand-orange/10 text-brand-ink hover:bg-brand-orange/20"
        title="Baixar a agenda em PDF"
      >
        <FileDown className="h-4 w-4 text-brand-orange" />
        <span className="hidden sm:inline">Baixar PDF</span>
      </Button>

      {mounted &&
        createPortal(
          <PrintableAgenda
            events={events}
            consultants={consultants}
            companies={companies}
            assistants={assistants}
            companyName={companyName}
            assistantNames={assistantNames}
          />,
          document.body
        )}
    </>
  );
}

function statusColor(event: AgendaEventData) {
  if (event.requires_planning === false) return "#B6C2C9";
  const done =
    event.plans.length > 0 && event.plans.every((p) => p.isCompleted);
  return done ? "#6DB344" : "#F68D2E";
}

function PrintableAgenda({
  events,
  consultants,
  companies,
  assistants,
  companyName,
  assistantNames,
}: {
  events: AgendaEventData[];
  consultants: string[];
  companies: PlanGroup[];
  assistants: PlanGroup[];
  companyName?: string;
  assistantNames: string[];
}) {
  const days = useMemo(() => {
    const keys = Array.from(
      new Set(events.map((e) => toDateKey(e.start_time)))
    ).sort();
    return keys.map((key) => ({
      key,
      date: new Date(`${key}T12:00:00`),
      events: events.filter((e) => toDateKey(e.start_time) === key),
    }));
  }, [events]);

  const hasCompanyPlan = companies.length > 0 || assistants.length > 0;

  return (
    <div className="print-portal bg-white text-brand-ink">
      <div className="mx-auto max-w-[760px] px-3 py-8 font-sans">
        <header
          className="print-page overflow-hidden rounded-3xl border border-[#E6EFF2] px-9 py-8"
          style={{
            backgroundColor: "#F7FCFD",
            backgroundImage:
              "radial-gradient(75% 70% at 85% 8%, rgba(125,227,244,0.55), transparent 60%), radial-gradient(60% 60% at 8% 92%, rgba(109,179,68,0.32), transparent 62%), radial-gradient(50% 50% at 45% 28%, rgba(1,182,209,0.16), transparent 60%)",
          }}
        >
          <div className="flex items-center gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                typeof loginLogoSrc === "string"
                  ? loginLogoSrc
                  : loginLogoSrc.src
              }
              alt="FSY"
              className="h-12 w-auto shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#01B6D1]">
                FSY Sessão Campinas
              </p>
              <h1 className="mt-1.5 font-display text-3xl font-black leading-none tracking-tight text-brand-ink">
                Agenda de Atividades
              </h1>
              {companyName && (
                <p className="bg-[#01B6D1]/12 mt-2 inline-flex items-center rounded-full px-3 py-1 font-display text-[13px] font-bold text-[#017A8C]">
                  {companyName}
                </p>
              )}
            </div>
          </div>

          {(consultants.length > 0 || assistantNames.length > 0) && (
            <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-[#E6EFF2] pt-5">
              {consultants.length > 0 && (
                <div className="min-w-0">
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#01B6D1]">
                    Consultores
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#3C4A52]">
                    {consultants.join(" · ")}
                  </p>
                </div>
              )}
              {assistantNames.length > 0 && (
                <div className="min-w-0">
                  <p className="text-[9.5px] font-bold normal-case tracking-[0.16em] text-[#E10F54]">
                    CAs
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#3C4A52]">
                    {assistantNames.join(" · ")}
                  </p>
                </div>
              )}
            </div>
          )}
        </header>

        {days.map((day, dayIndex) => (
          <section
            key={day.key}
            className={
              dayIndex > 0 ? "print-page print-break mt-9" : "print-page mt-9"
            }
          >
            <div className="flex items-baseline justify-between gap-3 border-b border-[#E6EFF2] pb-2.5">
              <h2 className="font-display text-lg font-extrabold capitalize tracking-tight text-brand-ink">
                {formatDateLong(day.date)}
              </h2>
              <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A2B0B8]">
                {day.events.length} atividades
              </span>
            </div>

            <div className="mt-1 divide-y divide-[#EFF4F6]">
              {day.events.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  consultants={consultants}
                />
              ))}
            </div>
          </section>
        ))}

        {hasCompanyPlan && (
          <section className="print-page print-break mt-10">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-brand-ink">
              Planejamento das companhias
            </h2>
            <p className="mt-1 text-[11px] text-[#8595A0]">
              Detalhamento do que cada companhia já planejou.
            </p>

            <div className="mt-5 space-y-6">
              {[...companies, ...assistants].map((group) => (
                <CompanyAppendix key={group.id} group={group} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function EventRow({
  event,
  consultants,
}: {
  event: AgendaEventData;
  consultants: string[];
}) {
  const needsPlanning = event.requires_planning !== false;
  const type = eventActivityType(event);
  const lines = needsPlanning ? planLines(event, consultants) : [];

  return (
    <div className="print-page flex gap-4 py-3.5">
      <div className="w-[50px] shrink-0 text-right">
        <p className="font-display text-[12px] font-bold tabular-nums leading-tight text-brand-ink">
          {formatTime(event.start_time)}
        </p>
        <p className="text-[10px] leading-tight text-[#A2B0B8]">
          {formatTime(event.end_time)}
        </p>
      </div>

      <div
        className="min-w-0 flex-1 pl-4"
        style={{ borderLeft: `2px solid ${event.color_code}` }}
      >
        <div className="flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: statusColor(event) }}
          />
          <h3 className="font-display text-[13.5px] font-bold leading-tight text-brand-ink">
            {event.title}
          </h3>
        </div>

        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-[#7A8890]">
          <MapPin className="h-3 w-3" />
          {event.location}
          <span className="text-[#CBD5DA]">·</span>
          {activityTypeLabel(type)}
        </p>

        {lines.map((line) => (
          <div key={line.name} className="mt-2">
            {line.name !== "Planejamento" && (
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#A2B0B8]">
                {line.name}
              </p>
            )}
            <p className="mt-0.5 whitespace-pre-wrap text-[11px] leading-relaxed text-[#55636B]">
              {line.text.trim() || (
                <span className="italic text-[#A2B0B8]">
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

function CompanyAppendix({ group }: { group: PlanGroup }) {
  const events = group.events.filter((e) => e.plans.length > 0);
  if (events.length === 0) return null;

  return (
    <div className="print-page">
      <div className="flex items-center gap-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#01B6D1]" />
        <h3 className="font-display text-[13px] font-bold text-brand-ink">
          {group.name}
        </h3>
        {group.subtitle.length > 0 && (
          <span className="truncate text-[10px] text-[#A2B0B8]">
            {group.subtitle.join(" · ")}
          </span>
        )}
      </div>

      <div className="mt-2 space-y-3 border-l border-[#EFF4F6] pl-4">
        {events.map((event) => (
          <div key={event.id} className="print-page">
            <div className="flex items-baseline gap-2">
              <p className="font-display text-[12px] font-semibold text-brand-ink">
                {event.title}
              </p>
              <span className="text-[10px] text-[#A2B0B8]">
                {formatTime(event.start_time)}
              </span>
            </div>
            <div className="mt-1 space-y-1.5">
              {event.plans.map((plan) => (
                <div key={plan.consultantIndex} className="flex gap-2.5">
                  <span className="w-[104px] shrink-0 text-[9.5px] font-semibold uppercase tracking-wide text-[#8595A0]">
                    {plan.consultantName}
                  </span>
                  <p className="min-w-0 flex-1 whitespace-pre-wrap text-[10.5px] leading-relaxed text-[#55636B]">
                    {plan.planningText.trim() || (
                      <span className="italic text-[#A2B0B8]">—</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
