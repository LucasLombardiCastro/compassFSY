import {
  getHandbookContent,
  HANDBOOK_EVENT_RULES,
} from "@/features/agenda/handbook/content";
import type {
  HandbookEntry,
  HandbookEventRule,
} from "@/features/agenda/handbook/types";
import { toDateKey } from "@/lib/utils";

export interface HandbookEventLike {
  title: string;
  start_time: string;
}

/**
 * Titles come from the schedule/seed with different quote styles, accents and
 * spacing. Normalising them keeps the lookup deterministic without adding a
 * fragile ID to the database.
 */
export function normalizeHandbookTitle(title: string) {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[“”„«»"'’‘]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase();
}

export function findHandbookRule(
  title: string,
  dateKey?: string
): HandbookEventRule | undefined {
  const normalized = normalizeHandbookTitle(title);
  const exact = HANDBOOK_EVENT_RULES.filter((rule) =>
    rule.titles.some(
      (candidate) => normalizeHandbookTitle(candidate) === normalized
    )
  );

  // Admin-edited titles sometimes drop "Atividade", change the quote style or
  // append a small suffix. Fall back to the longest title that contains (or is
  // contained by) the event title, ignoring very short/ambiguous matches.
  const candidates =
    exact.length > 0
      ? exact
      : HANDBOOK_EVENT_RULES.flatMap((rule) =>
          rule.titles.map((candidate) => ({
            rule,
            normalizedCandidate: normalizeHandbookTitle(candidate),
          }))
        )
          .filter(
            ({ normalizedCandidate }) =>
              normalizedCandidate.length >= 12 &&
              (normalized.includes(normalizedCandidate) ||
                normalizedCandidate.includes(normalized))
          )
          .sort(
            (a, b) =>
              b.normalizedCandidate.length - a.normalizedCandidate.length
          )
          .slice(0, 1)
          .map(({ rule }) => rule);

  if (dateKey) {
    const dated = candidates.find((rule) => rule.dates?.includes(dateKey));
    if (dated) return dated;
  }

  return candidates.find((rule) => !rule.dates);
}

export function resolveHandbookEntry(
  event: HandbookEventLike
): HandbookEntry | null {
  const rule = findHandbookRule(event.title, toDateKey(event.start_time));
  if (!rule?.contentId) return null;
  return getHandbookContent(rule.contentId) ?? null;
}
