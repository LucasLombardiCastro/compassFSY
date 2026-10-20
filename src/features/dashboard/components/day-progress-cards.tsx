"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { ProgressRing } from "@/components/shared/progress-ring";

export interface DayProgress {
  dateKey: string;
  label: string;
  total: number;
  done: number;
  pct: number;
}

export function DayProgressCards({ days }: { days: DayProgress[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
      {days.map((day, i) => (
        <motion.div
          key={day.dateKey}
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            type: "spring",
            stiffness: 240,
            damping: 24,
            delay: i * 0.08,
          }}
          className="h-full"
        >
          <Link
            href={`/agenda?day=${day.dateKey}`}
            aria-label={`Ver agenda de ${day.label}`}
            className="shadow-soft hover:shadow-pop flex h-full items-center gap-2.5 rounded-2xl border border-border/60 bg-card p-3 transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-3.5"
          >
            <ProgressRing value={day.pct} size={50} stroke={5} />
            <div className="min-w-0">
              <p className="truncate font-display text-[13px] font-bold capitalize text-foreground sm:text-sm">
                {day.label}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
                {day.done} de {day.total}
              </p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
