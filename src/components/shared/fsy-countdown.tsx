"use client";

import { CalendarClock } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

interface FsyCountdownProps {
  startIso: string;
  className?: string;
}

function daysUntil(startIso: string) {
  const target = new Date(startIso);
  const today = new Date();
  const targetDay = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  ).getTime();
  const todayDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ).getTime();
  return Math.round((targetDay - todayDay) / 86400000);
}

export function FsyCountdown({ startIso, className }: FsyCountdownProps) {
  const [days, setDays] = useState(() => daysUntil(startIso));

  useEffect(() => {
    setDays(daysUntil(startIso));
    const id = setInterval(() => setDays(daysUntil(startIso)), 30 * 60 * 1000);
    return () => clearInterval(id);
  }, [startIso]);

  const label =
    days > 0
      ? days === 1
        ? "dia para o FSY"
        : "dias para o FSY"
      : days === 0
        ? "O FSY começa hoje!"
        : "O FSY já começou!";

  const live = days <= 0;
  const liveText = days === 0 ? "Hoje!" : "Ao vivo!";

  return (
    <>
      {/* Mobile: looks like a button, sits below "Ver agenda" */}
      <div
        className={cn(
          "shadow-soft inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-border/70 bg-white/85 px-4 text-center backdrop-blur sm:hidden",
          className
        )}
        role="timer"
        aria-label={label}
      >
        <span
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
            live ? "bg-brand-green/15" : "bg-brand-orange/15"
          )}
        >
          <CalendarClock
            className={cn(
              "h-4 w-4",
              live ? "text-brand-green" : "text-brand-orange"
            )}
          />
        </span>
        {live ? (
          <span
            className={cn(
              "font-display text-sm font-bold",
              days === 0 ? "text-brand-magenta" : "text-brand-green"
            )}
          >
            {liveText}
          </span>
        ) : (
          <span className="text-sm">
            <span className="font-display text-base font-bold tabular-nums text-foreground">
              {days}
            </span>{" "}
            <span className="font-medium text-muted-foreground">
              {days === 1 ? "dia" : "dias"} para o FSY
            </span>
          </span>
        )}
      </div>

      {/* Desktop: clean text, no box */}
      <div
        className={cn("hidden items-center gap-3 sm:flex", className)}
        role="timer"
        aria-label={label}
      >
        <CalendarClock
          className={cn(
            "h-6 w-6 shrink-0",
            live ? "text-brand-green" : "text-brand-cyanStrong"
          )}
        />
        <div className="leading-none">
          {live ? (
            <p
              className={cn(
                "font-display text-xl font-bold tracking-tight",
                days === 0 ? "text-brand-magenta" : "text-brand-green"
              )}
            >
              {liveText}
            </p>
          ) : (
            <p className="flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold tabular-nums tracking-tight text-foreground">
                {days}
              </span>
              <span className="text-sm font-semibold text-muted-foreground">
                {days === 1 ? "dia" : "dias"}
              </span>
            </p>
          )}
          <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {days > 0 ? "para o FSY" : label}
          </p>
        </div>
      </div>
    </>
  );
}
