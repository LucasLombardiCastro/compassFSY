/**
 * Natural ordering for company names. Postgres' default text ordering puts
 * "Companhia 10" before "Companhia 2"; `numeric: true` fixes that so the
 * numeric names read 1, 2, 3 … 10.
 */
const companyNameCollator = new Intl.Collator("pt-BR", {
  numeric: true,
  sensitivity: "base",
});

export function compareCompanyNames(a: string, b: string): number {
  return companyNameCollator.compare(a, b);
}

/** Returns a new array ordered by company name with natural numeric ordering. */
export function sortCompaniesByName<T extends { name: string }>(
  companies: readonly T[]
): T[] {
  return [...companies].sort((a, b) => compareCompanyNames(a.name, b.name));
}
