export const APP_NAME = "Compass FSY | Campinas";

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

export const ACTIVITY_TYPES = [
  { value: "JOINT", label: "Companhia Junta", description: "Um único planejamento para toda a companhia" },
  { value: "SEPARATED", label: "Companhia Separada", description: "Planejamento individual por consultor" },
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

export function activityTypeLabel(isSeparated: boolean) {
  return isSeparated ? "Companhia Separada" : "Companhia Junta";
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

export function activityTypeColor(isSeparated: boolean) {
  return isSeparated ? "#4C8A2B" : "#01B6D1";
}
