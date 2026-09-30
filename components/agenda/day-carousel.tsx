"use client";

import { useEffect, useRef } from "react";
import { cn, formatWeekday, formatWeekdayShort } from "@/lib/utils";

interface DayCarouselProps {
  days: string[];
  value: string;
  onChange: (day: string) => void;
  className?: string;
}

export function DayCarousel({
  days,
  value,
  onChange,
  className,
}: DayCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const active = scroller?.querySelector<HTMLElement>(
      '[data-active="true"]'
    );
    if (!scroller || !active) return;
    const target =
      active.offsetLeft - (scroller.clientWidth - active.clientWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [value]);

  if (days.length === 0) return null;

  return (
    <div
      ref={scrollerRef}
      role="group"
      aria-label="Selecionar dia"
      className={cn(
        "flex w-full min-w-0 items-stretch gap-1 overflow-x-auto rounded-2xl border border-border/60 bg-white/80 p-1 shadow-soft backdrop-blur",
        "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      {days.map((day) => {
        const date = new Date(`${day}T12:00:00`);
        const active = day === value;
        return (
          <button
            key={day}
            type="button"
            data-active={active}
            aria-pressed={active}
            aria-label={formatWeekday(date)}
            onClick={() => onChange(day)}
            className={cn(
              "relative flex min-w-[3.5rem] flex-1 select-none flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              active
                ? "bg-brand-cyanStrong text-white shadow-pop"
                : "text-brand-ink hover:bg-muted/70"
            )}
          >
            <span
              className={cn(
                "text-[10px] font-semibold uppercase leading-none tracking-wider",
                active ? "text-white/85" : "text-muted-foreground"
              )}
            >
              {formatWeekdayShort(date)}
            </span>
            <span className="font-display text-base font-bold leading-none tabular-nums">
              {String(date.getDate()).padStart(2, "0")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
