"use client";

import { motion } from "framer-motion";
import { Eye } from "lucide-react";

export function GuestBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden border-b border-brand-cyanStrong/20 bg-brand-cyan/15 backdrop-blur"
    >
      <div className="mesh-gradient pointer-events-none absolute inset-0 opacity-30" />
      <div className="container relative flex max-w-5xl items-center justify-center gap-2 py-2.5 text-center">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-cyanStrong/15 text-brand-cyanStrong">
          <Eye className="h-3.5 w-3.5" />
        </span>
        <p className="text-[13px] font-medium leading-tight text-foreground">
          <span className="font-bold">Modo Visitante</span> · dados de
          demonstração — nenhuma alteração é salva no banco de dados.
        </p>
      </div>
    </motion.div>
  );
}
