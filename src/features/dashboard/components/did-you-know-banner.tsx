"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DID_YOU_KNOW_FACTS } from "@/features/dashboard/did-you-know";
import { cn } from "@/lib/utils";

export function DidYouKnowBanner() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const total = DID_YOU_KNOW_FACTS.length;
  const fact = DID_YOU_KNOW_FACTS[index];
  if (!fact) return null;

  const goTo = (next: number) => {
    setDirection(next > index ? 1 : -1);
    setIndex((next + total) % total);
  };

  return (
    <section
      aria-label="Você Sabia?"
      className="shadow-soft relative overflow-hidden rounded-3xl border border-brand-yellowDeep/25 bg-brand-yellow/15 dark:border-brand-yellow/20 dark:bg-brand-yellow/10"
    >
      <div className="mesh-gradient pointer-events-none absolute inset-0 opacity-20" />

      <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-yellow/40 text-brand-ink">
          <Lightbulb className="h-5 w-5" aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-foreground/70">
            Você sabia?
          </p>

          <div className="mt-1 min-h-24 sm:min-h-20">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={fact.id}
                initial={{ opacity: 0, x: direction * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -18 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <h2 className="font-display text-base font-bold leading-tight text-foreground sm:text-lg">
                  {fact.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-foreground/80">
                  {fact.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {fact.source}
          </p>
        </div>

        {total > 1 && (
          <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
            <div className="flex items-center gap-1">
              {DID_YOU_KNOW_FACTS.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(itemIndex)}
                  aria-label={`Ver curiosidade ${itemIndex + 1} de ${total}`}
                  aria-current={itemIndex === index}
                  className={cn(
                    "h-1.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    itemIndex === index
                      ? "w-5 bg-brand-yellowDeep"
                      : "w-1.5 bg-brand-yellowDeep/30 hover:bg-brand-yellowDeep/50"
                  )}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => goTo(index - 1)}
                aria-label="Curiosidade anterior"
                title="Curiosidade anterior"
                className="h-8 w-8 rounded-full text-muted-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => goTo(index + 1)}
                aria-label="Próxima curiosidade"
                title="Próxima curiosidade"
                className="h-8 w-8 rounded-full text-muted-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
