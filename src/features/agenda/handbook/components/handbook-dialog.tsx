"use client";

import { ArrowLeft, BookOpen, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckInPresentationLink } from "@/features/agenda/components/check-in-presentation-link";
import { resolveHandbookEntry } from "@/features/agenda/handbook/handbook";
import type {
  HandbookBlock,
  HandbookEntry,
  HandbookRole,
} from "@/features/agenda/handbook/types";
import {
  HANDBOOK_ROLE_LABELS,
  HANDBOOK_ROLE_ORDER,
  NO_HANDBOOK_INSTRUCTIONS,
} from "@/features/agenda/handbook/types";
import type { AgendaEventData } from "@/features/agenda/types";
import { cn } from "@/lib/utils";

interface HandbookDialogProps {
  event: AgendaEventData | null;
  onClose: () => void;
}

export function HandbookDialog({ event, onClose }: HandbookDialogProps) {
  const entry = event ? resolveHandbookEntry(event) : null;

  return (
    <Dialog open={Boolean(event)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] w-[calc(100%-1rem)] max-w-2xl gap-0 overflow-hidden rounded-2xl border p-0 sm:w-[calc(100%-2rem)] sm:rounded-3xl"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        {event && (
          <>
            <DialogHeader className="flex flex-row items-start gap-3 space-y-0 border-b border-border/60 px-4 py-3 text-left sm:px-5 sm:py-4">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label="Voltar para a atividade"
                title="Voltar para a atividade"
                className="mt-0.5 h-9 w-9 shrink-0 rounded-full text-muted-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-magenta">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden />
                  Manual da Equipe
                </p>
                <DialogTitle className="mt-0.5 font-display text-lg leading-tight">
                  {event.title}
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
                  {entry ? (
                    <>
                      {entry.title} · {formatPages(entry.pages)}
                    </>
                  ) : (
                    "Instruções da atividade"
                  )}
                </DialogDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label="Fechar instruções"
                title="Fechar instruções"
                className="h-9 w-9 shrink-0 rounded-full text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogHeader>

            <div className="max-h-[calc(90dvh-6.5rem)] overflow-y-auto overscroll-contain px-4 pb-8 pt-4 sm:px-5">
              {entry ? (
                <HandbookBody entry={entry} />
              ) : (
                <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-muted px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-cyan/20 text-brand-cyanStrong">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      Sem instruções específicas
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {NO_HANDBOOK_INSTRUCTIONS}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function HandbookBody({ entry }: { entry: HandbookEntry }) {
  const roles = HANDBOOK_ROLE_ORDER.filter((role) => entry.sections[role]);
  const defaultRole: HandbookRole | null = roles.includes("CONSULTANTS")
    ? "CONSULTANTS"
    : roles.includes("COORDINATOR")
      ? "COORDINATOR"
      : (roles[0] ?? null);

  return (
    <div className="space-y-5">
      {entry.id === "check-in" && <CheckInPresentationLink />}

      <p className="rounded-xl bg-muted/70 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        Instruções do <strong>Manual da Equipe FSY 2027</strong> (
        {formatPages(entry.pages)}).
      </p>

      {entry.overview && <HandbookBlocks blocks={entry.overview} />}

      {roles.length === 0 ? null : roles.length === 1 && defaultRole ? (
        <section className="space-y-3">
          <RoleHeading
            role={defaultRole}
            heading={entry.sections[defaultRole]?.heading}
          />
          <HandbookBlocks blocks={entry.sections[defaultRole]?.blocks ?? []} />
        </section>
      ) : (
        <Tabs defaultValue={defaultRole ?? undefined} className="space-y-4">
          <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl bg-muted p-1">
            {roles.map((role) => (
              <TabsTrigger
                key={role}
                value={role}
                className="shrink-0 px-3 py-1.5 text-xs data-[state=active]:bg-background sm:text-sm"
              >
                {HANDBOOK_ROLE_LABELS[role]}
              </TabsTrigger>
            ))}
          </TabsList>

          {roles.map((role) => (
            <TabsContent key={role} value={role} className="space-y-3">
              <RoleHeading
                role={role}
                heading={entry.sections[role]?.heading}
              />
              <HandbookBlocks blocks={entry.sections[role]?.blocks ?? []} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}

function RoleHeading({
  role,
  heading,
}: {
  role: HandbookRole;
  heading?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-brand-magenta/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-magenta">
        {HANDBOOK_ROLE_LABELS[role]}
      </span>
      {heading && heading !== HANDBOOK_ROLE_LABELS[role] && (
        <span className="text-xs text-muted-foreground">{heading}</span>
      )}
    </div>
  );
}

function HandbookBlocks({ blocks }: { blocks: HandbookBlock[] }) {
  return (
    <div className="space-y-3">
      {blocks.map((block, index) => (
        <HandbookBlockView key={index} block={block} />
      ))}
    </div>
  );
}

function HandbookBlockView({ block }: { block: HandbookBlock }) {
  switch (block.kind) {
    case "subheading":
      return (
        <h3 className="pt-2 font-display text-lg font-semibold leading-snug text-foreground">
          <InlineText text={block.text} />
        </h3>
      );
    case "paragraph":
      return (
        <p className="text-[15px] leading-relaxed text-foreground/90">
          <InlineText text={block.text} />
        </p>
      );
    case "list":
      return (
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-foreground/90 marker:text-brand-magenta/70">
          {block.items.map((item, index) => {
            const text = typeof item === "string" ? item : item.text;
            const depth = typeof item === "string" ? 0 : (item.depth ?? 0);
            return (
              <li key={index} className={depth > 0 ? "ml-5" : undefined}>
                <InlineText text={text} />
              </li>
            );
          })}
        </ul>
      );
    case "quote":
      return (
        <blockquote className="border-l-2 border-brand-cyanStrong/50 pl-3 text-[15px] italic leading-relaxed text-foreground/80">
          <p>
            <InlineText text={block.text} />
          </p>
          {block.attribution && (
            <footer className="mt-1 text-xs not-italic text-muted-foreground">
              {block.attribution}
            </footer>
          )}
        </blockquote>
      );
    case "note":
      return (
        <div
          className={cn(
            "rounded-xl border border-dashed border-border bg-muted/60 px-3 py-2.5",
            "text-[14px] leading-relaxed text-muted-foreground"
          )}
        >
          <InlineText text={block.text} />
        </div>
      );
  }
}

/** Supports the light emphasis markers used by the transcribed manual text:
 * `**bold**` and `_italic_`. */
function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("_") && part.endsWith("_")) {
          return <em key={index}>{part.slice(1, -1)}</em>;
        }
        return part;
      })}
    </>
  );
}

function formatPages(pages: number[]) {
  const unique = [...new Set(pages)].sort((a, b) => a - b);
  if (unique.length === 0) return "";
  if (unique.length === 1) return `p. ${unique[0]}`;
  const first = unique[0];
  const last = unique[unique.length - 1];
  if (first === undefined || last === undefined) return "";
  const contiguous = unique.every((page, index) => page === first + index);
  if (contiguous) return `pp. ${first}–${last}`;
  return `pp. ${unique.join(", ")}`;
}
