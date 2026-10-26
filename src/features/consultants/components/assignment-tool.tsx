"use client";

import { motion } from "framer-motion";
import { MessageCircle, PersonStanding, UsersRound } from "lucide-react";
import { useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import type { AdminCompany, AdminConsultant } from "@/app/(app)/admin/page";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { assignConsultant } from "@/features/consultants/actions";
import { CONSULTANT_SEX_COLORS } from "@/lib/constants";
import { cn, formatWhatsapp, whatsappHref } from "@/lib/utils";

interface AssignmentToolProps {
  companies: AdminCompany[];
  consultants: AdminConsultant[];
}

type DropTarget =
  { kind: "company"; companyId: string } | { kind: "unassigned" };

type Point = { x: number; y: number };

function pointFromEvent(
  event: MouseEvent | TouchEvent | PointerEvent
): Point | null {
  if ("changedTouches" in event) {
    const touch = event.changedTouches[0];
    return touch ? { x: touch.clientX, y: touch.clientY } : null;
  }
  return { x: event.clientX, y: event.clientY };
}

function dropTargetAt(
  point: Point,
  draggingId: string | null
): DropTarget | null {
  for (const node of document.elementsFromPoint(point.x, point.y)) {
    if (!(node instanceof HTMLElement)) continue;
    if (draggingId && node.closest(`[data-consultant-id="${draggingId}"]`)) {
      continue;
    }

    const target = node.closest<HTMLElement>("[data-drop-kind]");
    if (!target) continue;

    if (target.dataset.dropKind === "unassigned") {
      return { kind: "unassigned" };
    }
    if (target.dataset.dropKind === "company" && target.dataset.companyId) {
      return { kind: "company", companyId: target.dataset.companyId };
    }
  }
  return null;
}

function targetKey(target: DropTarget | null) {
  if (!target) return null;
  return target.kind === "unassigned"
    ? "unassigned"
    : `company:${target.companyId}`;
}

function sortConsultants(consultants: AdminConsultant[]) {
  return [...consultants].sort((a, b) => {
    if (a.sex !== b.sex) return a.sex === "MALE" ? -1 : 1;
    return a.fullName.localeCompare(b.fullName, "pt-BR");
  });
}

function shortCompanyName(name: string) {
  return name.replace(/^Companhia\s+/i, "Comp. ");
}

export function AssignmentTool({
  companies,
  consultants,
}: AssignmentToolProps) {
  const [overrides, setOverrides] = useState<Record<string, string | null>>({});
  const [hoverTarget, setHoverTarget] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminConsultant | null>(null);
  const [, startTransition] = useTransition();

  const companyNames = useMemo(
    () => new Map(companies.map((company) => [company.id, company.name])),
    [companies]
  );

  const companyIdOf = (consultant: AdminConsultant) =>
    Object.prototype.hasOwnProperty.call(overrides, consultant.id)
      ? (overrides[consultant.id] ?? null)
      : consultant.companyId;

  const { unassigned, byCompany } = useMemo(() => {
    const unassignedList: AdminConsultant[] = [];
    const companyMap = new Map<string, AdminConsultant[]>();
    for (const company of companies) companyMap.set(company.id, []);

    for (const consultant of consultants) {
      const companyId = Object.prototype.hasOwnProperty.call(
        overrides,
        consultant.id
      )
        ? (overrides[consultant.id] ?? null)
        : consultant.companyId;
      const list = companyId ? companyMap.get(companyId) : undefined;
      if (list) list.push(consultant);
      else unassignedList.push(consultant);
    }

    for (const [companyId, list] of companyMap) {
      companyMap.set(companyId, sortConsultants(list));
    }

    return {
      unassigned: sortConsultants(unassignedList),
      byCompany: companyMap,
    };
  }, [companies, consultants, overrides]);

  const handleDragStart = () => {
    setHoverTarget(null);
  };

  const handleDragMove = (id: string, x: number, y: number) => {
    const key = targetKey(dropTargetAt({ x, y }, id));
    setHoverTarget((current) => (current === key ? current : key));
  };

  const handleDragEnd = (id: string, x: number, y: number) => {
    const target = dropTargetAt({ x, y }, id);
    setHoverTarget(null);
    if (!target) return;

    const consultant = consultants.find((item) => item.id === id);
    if (!consultant) return;

    const previous = companyIdOf(consultant);
    const next = target.kind === "company" ? target.companyId : null;
    if (previous === next) return;

    setOverrides((current) => ({ ...current, [id]: next }));
    startTransition(async () => {
      const result = await assignConsultant(id, next);
      if (result.error) {
        setOverrides((current) => ({ ...current, [id]: previous }));
        toast.error(result.error);
        return;
      }

      const destination = next ? companyNames.get(next) : null;
      toast.success(
        destination
          ? `${consultant.fullName} → ${shortCompanyName(destination)}`
          : `${consultant.fullName} está sem designação.`
      );
    });
  };

  const selectedCompanyId = selected ? companyIdOf(selected) : null;
  const selectedCompany = selectedCompanyId
    ? companyNames.get(selectedCompanyId)
    : null;
  const selectedCompanyName = selectedCompany
    ? shortCompanyName(selectedCompany)
    : "Sem companhia";

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Arraste os consultores para as companhias. Para trocar ou remover uma
        designação, arraste o consultor para outra companhia ou de volta para a
        lista.
      </p>

      <div className="grid gap-5 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-0">
        <section
          data-drop-kind="unassigned"
          className={cn(
            "pb-5 transition-colors duration-200 lg:sticky lg:top-24 lg:self-start lg:border-r lg:border-border/60 lg:pb-0 lg:pr-6",
            hoverTarget === "unassigned"
              ? "lg:border-r-brand-cyanStrong"
              : "lg:border-r-border/60"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">Sem designação</h2>
            <Badge variant="outline">{unassigned.length}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Solte um consultor aqui para deixá-lo sem companhia.
          </p>

          <div className="mt-3 divide-y divide-border/50">
            {unassigned.length === 0 ? (
              <p className="py-4 text-xs text-muted-foreground">
                Todos os consultores estão designados.
              </p>
            ) : (
              unassigned.map((consultant) => (
                <DraggableConsultant
                  key={consultant.id}
                  consultant={consultant}
                  variant="unassigned"
                  onDragStart={handleDragStart}
                  onDragMove={handleDragMove}
                  onDragEnd={handleDragEnd}
                  onSelect={setSelected}
                />
              ))
            )}
          </div>
        </section>

        <section aria-label="Companhias" className="lg:pl-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {companies.map((company) => {
              const assigned = byCompany.get(company.id) ?? [];
              const count = assigned.length;
              const hovered = hoverTarget === `company:${company.id}`;

              return (
                <div
                  key={company.id}
                  data-drop-kind="company"
                  data-company-id={company.id}
                  className={cn(
                    "relative flex min-h-[17rem] flex-col rounded-3xl border-2 bg-card p-4 transition-all duration-200",
                    count < 2
                      ? "border-brand-magenta/40"
                      : "border-brand-green/50",
                    hovered &&
                      "-translate-y-0.5 scale-[1.02] ring-4 ring-brand-cyanStrong/20"
                  )}
                >
                  <div className="text-center">
                    <h3
                      title={company.name}
                      className="truncate font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl"
                    >
                      {shortCompanyName(company.name)}
                    </h3>
                    <div className="mt-3 flex flex-col items-center gap-1">
                      <UsersRound
                        className={cn(
                          "h-9 w-9",
                          count === 0
                            ? "text-muted-foreground/35"
                            : "text-brand-cyanStrong"
                        )}
                        aria-hidden
                      />
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {count} consultor{count === 1 ? "" : "es"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-1 flex-wrap content-start items-center justify-center">
                    {assigned.map((consultant, index) => (
                      <div
                        key={consultant.id}
                        className={cn(
                          "flex min-w-0 max-w-full items-center",
                          index > 0 && "border-l border-border/60"
                        )}
                      >
                        <DraggableConsultant
                          consultant={consultant}
                          variant="assigned"
                          onDragStart={handleDragStart}
                          onDragMove={handleDragMove}
                          onDragEnd={handleDragEnd}
                          onSelect={setSelected}
                        />
                      </div>
                    ))}

                    {count === 0 && (
                      <p className="pt-2 text-center text-xs text-muted-foreground">
                        Nenhum consultor designado
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">
              {selected?.fullName}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Informações do consultor.
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-semibold">Código:</span> {selected.code}
              </p>
              <p>
                <span className="font-semibold">Idade:</span>{" "}
                {selected.age ? `${selected.age} anos` : "—"}
              </p>
              <p>
                <span className="font-semibold">Sexo:</span>{" "}
                {selected.sex === "MALE" ? "Homem" : "Mulher"}
              </p>
              <p>
                <span className="font-semibold">Companhia:</span>{" "}
                {selectedCompanyName}
              </p>
              <p className="flex items-center gap-1.5">
                <span className="font-semibold">WhatsApp:</span>
                {selected.whatsapp ? (
                  <a
                    href={whatsappHref(selected.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-brand-cyanStrong underline-offset-4 hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden />
                    {formatWhatsapp(selected.whatsapp)}
                  </a>
                ) : (
                  "—"
                )}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DraggableConsultant({
  consultant,
  variant,
  onDragStart,
  onDragMove,
  onDragEnd,
  onSelect,
}: {
  consultant: AdminConsultant;
  variant: "unassigned" | "assigned";
  onDragStart: (id: string) => void;
  onDragMove: (id: string, x: number, y: number) => void;
  onDragEnd: (id: string, x: number, y: number) => void;
  onSelect: (consultant: AdminConsultant) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const draggedRef = useRef(false);
  const color = CONSULTANT_SEX_COLORS[consultant.sex];
  const isAssigned = variant === "assigned";
  const age = consultant.age ? ` (${consultant.age})` : "";

  return (
    <motion.div
      layout
      drag
      dragSnapToOrigin
      dragElastic={0.18}
      dragMomentum={false}
      whileHover={isAssigned ? undefined : { x: 2 }}
      whileDrag={{
        zIndex: 60,
        cursor: "grabbing",
      }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      onDragStart={() => {
        draggedRef.current = true;
        setDragging(true);
        onDragStart(consultant.id);
      }}
      onDrag={(event) => {
        const point = pointFromEvent(event);
        if (point) onDragMove(consultant.id, point.x, point.y);
      }}
      onDragEnd={(event) => {
        setDragging(false);
        const point = pointFromEvent(event);
        onDragEnd(consultant.id, point?.x ?? 0, point?.y ?? 0);
      }}
      onPointerDown={() => {
        draggedRef.current = false;
      }}
      onClick={() => {
        if (draggedRef.current) {
          draggedRef.current = false;
          return;
        }
        onSelect(consultant);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(consultant);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Abrir informações de ${consultant.fullName}`}
      data-consultant-id={consultant.id}
      className={cn(
        "relative flex cursor-grab touch-none select-none items-center transition-colors active:cursor-grabbing",
        isAssigned
          ? "min-w-0 gap-1.5 px-3 py-1"
          : "w-full gap-3 px-1 py-2.5 hover:bg-muted/40"
      )}
    >
      <motion.span
        animate={{ color: dragging ? "#FACC15" : color }}
        transition={{ duration: 0.15 }}
        className="inline-flex shrink-0"
      >
        <PersonStanding
          className={isAssigned ? "h-5 w-5" : "h-8 w-8"}
          aria-hidden
        />
      </motion.span>

      <span
        className={cn(
          "truncate text-sm font-semibold",
          isAssigned ? "max-w-[12rem]" : "min-w-0 flex-1"
        )}
        style={{ color }}
      >
        {consultant.fullName}
        {age && (
          <span className="font-normal text-muted-foreground">{age}</span>
        )}
      </span>
    </motion.div>
  );
}
