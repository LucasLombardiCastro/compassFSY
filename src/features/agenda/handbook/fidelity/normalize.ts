/**
 * Normalize the parts of the handbook text that are extraction artifacts.
 *
 * The fidelity gate is intentionally strict: letters, digits, punctuation,
 * accents, quotes, dashes and case are preserved. Only line wrapping,
 * justification whitespace and presentation markers are removed.
 */
export function normalizeHandbookText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\u00a0/g, " ")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/_([^_\s][^_]*?[^_\s])_/g, "$1")
    .replace(/(\p{L})- (\p{Ll})/gu, "$1$2")
    .replace(/[ \t\r\n]+/g, " ")
    .trim();
}

/** Lowercase, accent-free, punctuation-free form used only for fuzzy matching. */
export function normalizeForMatch(value: string): string {
  return normalizeHandbookText(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
