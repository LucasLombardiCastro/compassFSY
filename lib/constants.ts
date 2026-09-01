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
