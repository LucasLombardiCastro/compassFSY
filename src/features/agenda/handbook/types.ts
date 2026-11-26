export type HandbookRole =
  "CONSULTANTS" | "ASSISTANT_COORDINATOR" | "COORDINATOR" | "DIRECTOR";

export type HandbookListItem = string | { text: string; depth?: number };

export type HandbookBlock =
  | { kind: "subheading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: HandbookListItem[] }
  | { kind: "quote"; text: string; attribution?: string }
  | { kind: "note"; text: string };

interface HandbookSection {
  heading: string;
  blocks: HandbookBlock[];
}

export interface HandbookEntry {
  id: string;
  title: string;
  pages: number[];
  overview?: HandbookBlock[];
  sections: Partial<Record<HandbookRole, HandbookSection>>;
}

export interface HandbookEventRule {
  /** Agenda titles exactly as they appear in the schedule/database. */
  titles: string[];
  /** Restricts the rule to these event dates (`YYYY-MM-DD`). */
  dates?: string[];
  /** `null` means the handbook has no activity-specific instructions. */
  contentId: string | null;
}

export const HANDBOOK_ROLE_ORDER: HandbookRole[] = [
  "CONSULTANTS",
  "ASSISTANT_COORDINATOR",
  "COORDINATOR",
  "DIRECTOR",
];

export const HANDBOOK_ROLE_LABELS: Record<HandbookRole, string> = {
  CONSULTANTS: "Consultores",
  ASSISTANT_COORDINATOR: "CAs",
  COORDINATOR: "Coordenadores",
  DIRECTOR: "Casal Diretor",
};

export const NO_HANDBOOK_INSTRUCTIONS =
  "O Manual da Equipe não traz instruções específicas para esta atividade. Fale com seu coordenador assistente.";
