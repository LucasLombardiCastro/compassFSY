"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Code2,
  Database,
  HelpCircle,
  LayoutDashboard,
  type LucideIcon,
  Rocket,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { MiniTemple } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "fsy_guest_welcome_seen_v1";

interface Step {
  icon: LucideIcon;
  accent: string;
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
}

const slideVariants = {
  enter: (d: number) => ({ opacity: 0, x: d > 0 ? 48 : -48 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d > 0 ? -48 : 48 }),
};

const STEPS: Step[] = [
  {
    icon: Sparkles,
    accent: "#7DE3F4",
    eyebrow: "Bem-vindo",
    title: "Você está no Modo Visitante",
    description:
      "Esta é uma demonstração do Compass FSY, a ferramenta que a liderança voluntária usa para planejar o FSY Campinas 2027 — um evento com mais de 600 jovens e mais de 100 voluntários.",
    points: [
      "Explore todas as telas livremente, sem cadastro e sem risco.",
      "Os dados são fictícios e nada é gravado no banco de dados.",
      "A qualquer momento você pode pular a introdução ou rever este tour.",
    ],
  },
  {
    icon: CalendarDays,
    accent: "#6DB344",
    eyebrow: "Passo 1",
    title: "Agenda dia a dia",
    description:
      "O coração do app: mais de 90 atividades organizadas por dia, com horário, participantes e tipo de planejamento.",
    points: [
      "Atividades em companhia junta, separadas por consultor ou sem planejamento.",
      "Marcação de concluído com salvamento automático e indicador visual.",
      "Exportação em PDF para consultar offline durante o evento.",
    ],
  },
  {
    icon: LayoutDashboard,
    accent: "#01B6D1",
    eyebrow: "Passo 2",
    title: "Visão geral e administração",
    description:
      "A liderança acompanha o progresso das companhias em tempo real e gerencia o evento em um único lugar.",
    points: [
      "Dashboard com o progresso de cada companhia e CA.",
      "Administração de companhias, consultores, eventos e líderes.",
      "No modo visitante tudo é visível, mas nenhuma alteração é salva.",
    ],
  },
  {
    icon: Code2,
    accent: "#E10F54",
    eyebrow: "",
    title: "Como foi construído",
    description:
      "Construído do zero, pensado para rodar sem custo e funcionar offline no dia do evento.",
    points: [
      "Next.js 15 + React 19 + TypeScript, com Server Actions e validação por Zod.",
      "Tailwind CSS, shadcn/ui (Radix) e Framer Motion na interface.",
      "Supabase (PostgreSQL, Auth e RLS) nos dados; jose e bcryptjs nas sessões.",
      "Deploy na Vercel com backup diário do banco via GitHub Actions + pg_dump.",
    ],
  },
  {
    icon: Rocket,
    accent: "#F68D2E",
    eyebrow: "Comece agora",
    title: "Tudo pronto para explorar",
    description:
      "O planejamento já feito fica disponível para consulta rápida, mesmo sem internet.",
    points: [
      "Navegue pela agenda, pelo dashboard e pelo painel administrativo.",
      "Abra o planejamento de cada companhia e acompanhe o progresso.",
      "Divirta-se explorando — e obrigado pela visita!",
    ],
  },
];

export function GuestWelcome() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const forced = window.location.search.includes("welcome=1");
    const seen = window.localStorage.getItem(STORAGE_KEY) === "1";
    if (forced || !seen) setOpen(true);
  }, []);

  const finish = useCallback((nextOpen: boolean) => {
    window.localStorage.setItem(STORAGE_KEY, "1");
    setOpen(nextOpen);
    if (!nextOpen) setStep(0);
  }, []);

  const go = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const isLast = step === STEPS.length - 1;

  return (
    <>
      <AnimatePresence>
        {mounted && !open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 12 }}
            onClick={() => setOpen(true)}
            title="Rever o tour do modo visitante"
            className="shadow-pop fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-brand-ink text-white transition-transform hover:scale-105 dark:bg-primary dark:text-primary-foreground"
          >
            <HelpCircle className="h-6 w-6" />
          </motion.button>
        )}
      </AnimatePresence>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (!v) finish(false);
          else setOpen(true);
        }}
      >
        <DialogContent className="shadow-pop max-h-[92dvh] max-w-2xl gap-0 overflow-y-auto rounded-3xl border-0 p-0 sm:rounded-3xl">
          <DialogTitle className="sr-only">Tour do Modo Visitante</DialogTitle>
          <DialogDescription className="sr-only">
            Um tour passo a passo pelas funcionalidades do Compass FSY. Todos os
            dados são fictícios e nada é salvo no banco de dados.
          </DialogDescription>

          <div className="relative overflow-hidden">
            <div className="mesh-gradient animate-aurora absolute inset-0" />
            <div className="dot-grid absolute inset-0 opacity-10" />
            <div className="animate-float pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-cyan/40 blur-3xl" />
            <div className="animate-drift pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-brand-magenta/30 blur-3xl" />

            <div className="relative flex items-center justify-between gap-3 px-6 pb-4 pr-12 pt-6 sm:px-8 sm:pr-14">
              <div className="flex items-center gap-3">
                <span className="shadow-pop flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-white">
                  <MiniTemple className="h-full w-full rounded-2xl object-cover" />
                </span>
                <div>
                  <p className="font-display text-base font-extrabold leading-none text-foreground">
                    Compass FSY
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/60">
                    Campinas 2027
                  </p>
                </div>
              </div>
              <span className="shadow-soft inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-ink backdrop-blur">
                Modo Visitante
              </span>
            </div>

            <div className="relative h-1.5 w-full bg-white/40">
              <motion.div
                className="brand-gradient h-full"
                initial={false}
                animate={{
                  width: `${((step + 1) / STEPS.length) * 100}%`,
                }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
              />
            </div>
          </div>

          <div className="relative bg-card px-6 pb-6 pt-7 sm:px-8">
            <div className="min-h-[260px] sm:min-h-[240px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <StepBody step={STEPS[step]} />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => finish(false)}
                  className="gap-1.5 rounded-full text-muted-foreground"
                >
                  <SkipForward className="h-4 w-4" />
                  Pular introdução
                </Button>
                <div className="hidden items-center gap-1.5 sm:flex">
                  {STEPS.map((s, i) => (
                    <button
                      key={s.title}
                      type="button"
                      aria-label={`Ir para ${s.title}`}
                      onClick={() => go(i)}
                      className={cn(
                        "h-2 rounded-full transition-all",
                        i === step
                          ? "w-6 bg-brand-cyanStrong"
                          : "w-2 bg-muted-foreground/25 hover:bg-muted-foreground/40"
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {step > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => go(step - 1)}
                    className="gap-1.5 rounded-full"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Voltar
                  </Button>
                )}

                {isLast ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => finish(false)}
                    className="gap-1.5 rounded-full px-5"
                  >
                    <Check className="h-4 w-4" />
                    Começar a explorar
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => go(step + 1)}
                    className="gap-1.5 rounded-full px-5"
                  >
                    Próximo
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function StepBody({ step }: { step: Step | undefined }) {
  if (!step) return null;

  const Icon = step.icon;
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <motion.span
        initial={{ scale: 0.7, rotate: -8 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 18,
          delay: 0.05,
        }}
        className="shadow-soft flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl"
        style={{ backgroundColor: `${step.accent}22`, color: step.accent }}
      >
        <Icon className="h-8 w-8" />
      </motion.span>

      <div className="min-w-0">
        {step.eyebrow && (
          <p
            className="text-[11px] font-bold uppercase tracking-[0.18em]"
            style={{ color: step.accent }}
          >
            {step.eyebrow}
          </p>
        )}
        <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          {step.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step.description}
        </p>
        <ul className="mt-4 space-y-2">
          {step.points.map((point, i) => (
            <motion.li
              key={point}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.3 }}
              className="flex items-start gap-2.5 text-sm text-foreground"
            >
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: `${step.accent}22`,
                  color: step.accent,
                }}
              >
                <Check className="h-3 w-3" />
              </span>
              {point}
            </motion.li>
          ))}
        </ul>
        {step.eyebrow === "Bem-vindo" && (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Database className="h-3.5 w-3.5" />
            Visualização segura: nada é gravado no banco de dados.
          </p>
        )}
      </div>
    </div>
  );
}
