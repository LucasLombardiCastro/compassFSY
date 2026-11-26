import { HANDBOOK_EVENT_RULES } from "../event-rules.ts";
import type { HandbookEventRule } from "../types.ts";

/**
 * Node-friendly copy of the title lookup used by the app. Keeping it free of
 * `@/` imports lets the audit scripts run under Node's native TypeScript
 * support. `fidelity.test.ts` asserts that it agrees with the app's resolver.
 */
function normalizeHandbookTitle(title: string) {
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
