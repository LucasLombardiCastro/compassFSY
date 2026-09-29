export const APP_NAME = "Compass FSY | Campinas";

export const GUEST_DISPLAY_NAME = "Visitante";

// Returned by every write action while in guest mode. The mutation is skipped
// entirely, so the demonstration never touches the database.
export const GUEST_MODE_MESSAGE =
  "Modo visitante: simulação de demonstração — nada foi salvo no banco de dados.";

// FSY 2027 — Campinas. Usado como fallback do countdown quando não há eventos.
export const FSY_START_ISO = "2027-02-05T08:00:00-03:00";

export const BRAND_COLORS = {
  cyan: "#7DE3F4",
  magenta: "#E10F54",
  green: "#6DB344",
  orange: "#F68D2E",
  ink: "#0B2230",
} as const;

export const EVENT_COLORS = [
  { value: "#7DE3F4", label: "Ciano" },
  { value: "#E10F54", label: "Rosa" },
  { value: "#6DB344", label: "Verde" },
  { value: "#F68D2E", label: "Laranja" },
] as const;

export const PROFILE_ROLES = [
  { value: "DIRECTOR", label: "Casal Diretor" },
  { value: "COORDINATOR", label: "Coordenador" },
  { value: "ASSISTANT_COORDINATOR", label: "Coord. Assistente" },
] as const;

export const TARGET_ROLES = [
  { value: "CONSULTANTS", label: "Consultores" },
  { value: "ASSISTANT_COORDINATOR", label: "Coord. Assistentes" },
  { value: "COORDINATOR", label: "Coordenadores" },
  { value: "DIRECTOR", label: "Casal Diretor" },
] as const;

export type ActivityTypeValue = "JOINT" | "SEPARATED" | "NONE";

export const ACTIVITY_TYPES = [
  { value: "JOINT", label: "Companhia Junta", description: "Um único planejamento para toda a companhia" },
  { value: "SEPARATED", label: "Companhia Separada", description: "Planejamento individual por consultor" },
  { value: "NONE", label: "Sem planejamento", description: "Só aparece na agenda (ex.: jantar, dormir)" },
] as const;

export const ROLE_LABELS: Record<string, string> = {
  DIRECTOR: "Casal Diretor",
  COORDINATOR: "Coordenador",
  ASSISTANT_COORDINATOR: "Coord. Assistente",
  CONSULTANTS: "Consultores",
  COMPANY: "Consultores",
};

export function eventColorLabel(hex: string) {
  return EVENT_COLORS.find((c) => c.value.toLowerCase() === hex.toLowerCase())?.label ?? hex;
}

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

export function roleLabel(role: string) {
  return ROLE_LABELS[role] ?? role;
}

export const ROLE_COLORS: Record<string, string> = {
  DIRECTOR: "#E10F54",
  COORDINATOR: "#C2620E",
  ASSISTANT_COORDINATOR: "#4C8A2B",
  CONSULTANTS: "#01B6D1",
  COMPANY: "#01B6D1",
};


