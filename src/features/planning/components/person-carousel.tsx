"use client";

import { motion } from "framer-motion";
import { useEffect, useId, useRef } from "react";

import { cn, initials } from "@/lib/utils";

interface PersonOption {
  consultantIndex: number;
  name: string;
  done?: boolean;
}

interface PersonCarouselProps {
  people: PersonOption[];
  value: number;
  onChange: (consultantIndex: number) => void;
  className?: string;
}

/**
 * Pill-style selector for the planning of each consultant in a separated
 * activity. The active pill slides to the selected person.
 */
export function PersonCarousel({
  people,
  value,
  onChange,
  className,
}: PersonCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const indicatorId = useId();

  useEffect(() => {
    const scroller = scrollerRef.current;
    const active = scroller?.querySelector<HTMLElement>('[data-active="true"]');
    if (!scroller || !active) return;
    const target =
      active.offsetLeft - (scroller.clientWidth - active.clientWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [value]);

  if (people.length === 0) return null;

  return (
    <div
      ref={scrollerRef}
      role="group"
      aria-label="Selecionar consultor"
      className={cn(
        "flex w-full min-w-0 items-center gap-1 overflow-x-auto rounded-full border border-border/50 bg-muted/40 p-1",
        "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      {people.map((person) => {
        const active = person.consultantIndex === value;
        const firstName = person.name.trim().split(/\s+/)[0] ?? person.name;
        return (
          <button
            key={person.consultantIndex}
            type="button"
            data-active={active}
            aria-pressed={active}
            aria-label={person.name}
            title={person.name}
            onClick={() => onChange(person.consultantIndex)}
            className={cn(
              "relative flex min-w-[7.5rem] flex-1 shrink-0 select-none items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              active
                ? "text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId={`person-pill-${indicatorId}`}
                className="absolute inset-0 rounded-full bg-brand-cyanStrong shadow-sm"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10 flex min-w-0 items-center gap-2">
              <span
                className={cn(
                  "relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                  active
                    ? "bg-white/20 text-white"
                    : "brand-gradient text-brand-ink"
                )}
              >
                {initials(person.name)}
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-2",
                    active ? "border-brand-cyanStrong" : "border-muted",
                    person.done ? "bg-brand-green" : "bg-brand-orange"
                  )}
                />
              </span>
              <span className="max-w-[6rem] truncate leading-none">
                {firstName}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
