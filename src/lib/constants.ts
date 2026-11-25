export const GUEST_DISPLAY_NAME = "Visitante";

// localStorage key for the light/dark theme preference (see ThemeToggle).
export const THEME_STORAGE_KEY = "fsy-theme";

// Inline script applied before first paint so the theme never flashes the wrong
// colours. Dark is the default; only an explicit "light" choice opts out.
// Shared by the root layout and global-error so the two stay in sync.
export const THEME_INIT_SCRIPT = `(function(){try{var k="${THEME_STORAGE_KEY}";var s=localStorage.getItem(k);var d=s!=="light";document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

// Returned by every write action while in guest mode. The mutation is skipped
// entirely, so the demonstration never touches the database.
export const GUEST_MODE_MESSAGE =
  "Modo visitante: simulação de demonstração — nada foi salvo no banco de dados.";

// FSY 2027 — Campinas. Usado como fallback do countdown quando não há eventos.
export const FSY_START_ISO = "2027-02-05T08:00:00-03:00";

export const EVENT_COLORS = [
  { value: "#7DE3F4", label: "Ciano" },
  { value: "#E10F54", label: "Rosa" },
  { value: "#6DB344", label: "Verde" },
  { value: "#F68D2E", label: "Laranja" },
] as const;

export const CONSULTANT_SEXES = [
  { value: "MALE", label: "Homem" },
  { value: "FEMALE", label: "Mulher" },
] as const;

export const CONSULTANT_SEX_COLORS: Record<string, string> = {
  MALE: "#01B6D1",
  FEMALE: "#E10F54",
};

export const PROFILE_ROLES = [
  { value: "DIRECTOR", label: "Casal Dir." },
  { value: "COORDINATOR", label: "Coordenador" },
  { value: "ASSISTANT_COORDINATOR", label: "CAs" },
] as const;

export const TARGET_ROLES = [
  { value: "CONSULTANTS", label: "Consultores" },
  { value: "ASSISTANT_COORDINATOR", label: "CAs" },
  { value: "COORDINATOR", label: "Coordenadores" },
  { value: "DIRECTOR", label: "Casal Dir." },
] as const;

export type ActivityTypeValue = "JOINT" | "SEPARATED" | "NONE";

export const ACTIVITY_TYPES = [
  {
    value: "JOINT",
    label: "Junto",
    description: "Um único planejamento para toda a companhia",
  },
  {
    value: "SEPARATED",
    label: "Separado",
    description: "Planejamento individual por consultor",
  },
  {
    value: "NONE",
    label: "Sem planejamento",
    description: "Só aparece na agenda (ex.: jantar, dormir)",
  },
] as const;

export const ROLE_LABELS: Record<string, string> = {
  DIRECTOR: "Casal Dir.",
  COORDINATOR: "Coordenador",
  ASSISTANT_COORDINATOR: "CAs",
  CONSULTANTS: "Consultores",
  COMPANY: "Consultores",
};

export function eventActivityType(event: {
  is_separated: boolean;
  requires_planning: boolean;
}): ActivityTypeValue {
  if (event.requires_planning === false) return "NONE";
  return event.is_separated ? "SEPARATED" : "JOINT";
}

export function activityTypeLabel(type: ActivityTypeValue) {
  return ACTIVITY_TYPES.find((t) => t.value === type)?.label ?? type;
}

export function activityTypeColor(type: ActivityTypeValue) {
  return type === "SEPARATED"
    ? "#4C8A2B"
    : type === "NONE"
      ? "#64748B"
      : "#01B6D1";
}

export const ROLE_COLORS: Record<string, string> = {
  DIRECTOR: "#E10F54",
  COORDINATOR: "#C2620E",
  ASSISTANT_COORDINATOR: "#4C8A2B",
  CONSULTANTS: "#01B6D1",
  COMPANY: "#01B6D1",
};
