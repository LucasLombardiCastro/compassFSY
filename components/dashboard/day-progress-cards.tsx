"use client";

import { motion } from "framer-motion";
import { ProgressRing } from "@/components/progress-ring";

export interface DayProgress {
  label: string;
  total: number;
  done: number;
  pct: number;
}

export function DayProgressCards({ days }: { days: DayProgress[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {days.map((day, i) => (
        <motion.div
          key={day.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 26,
            delay: i * 0.05,
          }}
          className="flex items-center gap-3.5 rounded-2xl border border-border/60 bg-card p-3.5 shadow-soft transition-shadow duration-300 hover:shadow-pop"
        >
          <ProgressRing value={day.pct} />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold capitalize text-foreground">
              {day.label}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {day.done} de {day.total} atividades
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
