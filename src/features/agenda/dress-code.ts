/**
 * Dress code per event day ("Roupa: ...").
 *
 * The weekday map is the official FSY Campinas 2027 default and doubles as a
 * fallback when a day has no row in `event_day_settings` yet. Admins can
 * override any date from the events tab, and the database value wins.
 */
const DEFAULT_DRESS_CODE_BY_WEEKDAY: Record<number, string> = {
  0: "Roupa de Domingo",
  1: "Camiseta de Equipe FSY",
  2: "Camiseta de Equipe FSY e roupa de Domingo",
  3: "Camiseta de Equipe FSY",
  5: "Roupa Casual",
  6: "Camiseta de Equipe FSY",
};

export interface StoredDressCode {
  date: string;
  dress_code: string;
}

export function defaultDressCodeForDate(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return DEFAULT_DRESS_CODE_BY_WEEKDAY[date.getDay()] ?? "";
}

/**
 * Merges the official defaults with the values persisted by the admin. Dates
 * without a stored row (or with an empty stored value) fall back to the
 * weekday default.
 */
export function buildDressCodeMap(
  dates: string[],
  stored: StoredDressCode[] = []
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const date of dates) {
    map[date] = defaultDressCodeForDate(date);
  }
  for (const row of stored) {
    if (row.date in map && row.dress_code.trim()) {
      map[row.date] = row.dress_code;
    }
  }
  return map;
}
