/**
 * Natural ordering for company names. Postgres' default text ordering puts
 * "Companhia 10" before "Companhia 2"; comparing digit runs by their numeric
 * value fixes that so the names read 1, 2, 3 … 10.
 *
 * The comparison is done here (instead of relying on
 * `Intl.Collator(..., { numeric: true })`) so the order is identical in every
 * runtime, including environments with reduced ICU data.
 */
const textCollator = new Intl.Collator("pt-BR", { sensitivity: "base" });

const CHUNKS = /(\d+|\D+)/g;

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function chunksOf(value: string): string[] {
  return normalizeName(value).match(CHUNKS) ?? [];
}

function isDigits(chunk: string) {
  return /^\d+$/.test(chunk);
}

export function compareCompanyNames(a: string, b: string): number {
  const left = chunksOf(a);
  const right = chunksOf(b);
  const length = Math.max(left.length, right.length);

  for (let index = 0; index < length; index += 1) {
    const leftChunk = left[index];
    const rightChunk = right[index];

    if (leftChunk === undefined) return -1;
    if (rightChunk === undefined) return 1;

    if (isDigits(leftChunk) && isDigits(rightChunk)) {
      const diff = Number(leftChunk) - Number(rightChunk);
      if (diff !== 0) return diff;
      // "Companhia 2" before "Companhia 02" when the numeric value ties.
      if (leftChunk.length !== rightChunk.length) {
        return leftChunk.length - rightChunk.length;
      }
      continue;
    }

    const diff = textCollator.compare(leftChunk, rightChunk);
    if (diff !== 0) return diff;
  }

  return 0;
}

/** Returns a new array ordered by company name with natural numeric ordering. */
export function sortCompaniesByName<T extends { name: string }>(
  companies: readonly T[]
): T[] {
  return [...companies].sort((a, b) => compareCompanyNames(a.name, b.name));
}
