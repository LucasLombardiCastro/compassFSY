import type { HandbookSourceMap } from "./types.ts";

/**
 * The source map is the human-audited definition of what each activity page is
 * required to show. Every slice is extracted verbatim from the local PDF
 * snapshot; the fidelity gate hashes the result.
 *
 * `start.text` and `end.text` are normalized prefixes of the first PDF block
 * included and the first block excluded. Page numbers are printed page numbers.
 */
export const HANDBOOK_SOURCE_MAP: HandbookSourceMap = {
  "welcome-message": {
    entryId: "welcome-message",
    slices: [
      {
        start: { page: 36, text: "Mensagem do casal diretor da sessão" },
        end: { page: 36, text: "Grupo de debate de coordenadores" },
        target: "overview",
        includeStartHeading: false,
      },
    ],
  },
  "day-zero-meetings": {
    entryId: "day-zero-meetings",
    slices: [
      {
        start: { page: 36, text: "Grupo de debate de coordenadores" },
        endPage: 38,
        defaultTarget: "CONSULTANTS",
        includeStartHeading: false,
      },
    ],
  },
  "leader-meeting": {
    entryId: "leader-meeting",
    slices: [
      {
        start: { page: 69, text: "Coordenadores Assistente" },
        endPage: 69,
        includeStartHeading: false,
      },
    ],
  },
  "staff-meeting": {
    entryId: "staff-meeting",
    slices: [
      {
        start: { page: 39, text: "Reunião da equipe" },
        end: { page: 41, text: "Ensaio de dança (opcional)" },
        defaultTarget: "overview",
        includeStartHeading: false,
      },
    ],
  },
  "check-in": {
    entryId: "check-in",
    slices: [
      {
        start: { page: 42, text: "Check-in" },
        endPage: 45,
        defaultTarget: "overview",
        includeStartHeading: false,
      },
    ],
  },
  "know-consultant": {
    entryId: "know-consultant",
    slices: [
      {
        start: { page: 46, text: "Conheça seu consultor" },
        endPage: 50,
        includeStartHeading: false,
      },
    ],
  },
  "know-company": {
    entryId: "know-company",
    slices: [
      {
        start: { page: 51, text: "Conheça sua companhia" },
        end: { page: 56, text: "Orientação" },
        includeStartHeading: false,
      },
    ],
  },
  orientation: {
    entryId: "orientation",
    slices: [
      {
        start: { page: 56, text: "Orientação" },
        endPage: 59,
        includeStartHeading: false,
      },
    ],
  },
  "home-evening-games": {
    entryId: "home-evening-games",
    slices: [
      {
        start: { page: 60, text: "Brincadeiras da Noite No Lar" },
        end: { page: 62, text: "Lição da noite no lar" },
        includeStartHeading: false,
      },
    ],
  },
  "home-evening-lesson": {
    entryId: "home-evening-lesson",
    slices: [
      {
        start: { page: 62, text: "Lição da noite no lar" },
        end: { page: 63, text: "Jantar" },
        includeStartHeading: false,
      },
    ],
  },
  meals: {
    entryId: "meals",
    slices: [
      {
        start: {
          page: 63,
          text: "A hora da refeição é uma ótima oportunidade",
        },
        end: { page: 64, text: "Refletir e analisar (Para os dias seguintes" },
        target: "CONSULTANTS",
      },
      {
        start: { page: 74, text: "Mesmo que você esteja ocupado" },
        end: { page: 74, text: "Ensaio do Programa Musical" },
        target: "COORDINATOR",
      },
      {
        start: {
          page: 82,
          text: "Caso você seja o coordenador assistente responsável por supervisionar",
        },
        end: { page: 82, text: "Refletir e Analisar + Contagem dos" },
        target: "ASSISTANT_COORDINATOR",
      },
    ],
  },
  "meal-musical": {
    entryId: "meal-musical",
    slices: [
      {
        start: { page: 74, text: "Ensaio do Programa Musical" },
        end: { page: 75, text: "Atividade Compartilhar o Evangelho" },
        includeStartHeading: false,
      },
      {
        start: {
          page: 63,
          text: "A hora da refeição é uma ótima oportunidade",
        },
        end: { page: 64, text: "Refletir e analisar (Para os dias seguintes" },
        target: "CONSULTANTS",
      },
    ],
  },
  reflect: {
    entryId: "reflect",
    slices: [
      {
        start: {
          page: 64,
          text: "Refletir e analisar (Para os dias seguintes",
        },
        end: { page: 67, text: "Contagem noturna dos participantes" },
        includeStartHeading: false,
      },
    ],
  },
  "reflect-company": {
    entryId: "reflect-company",
    slices: [
      {
        start: { page: 110, text: "Refletir e Analisar em companhia" },
        endPage: 110,
        defaultTarget: "CONSULTANTS",
        includeStartHeading: false,
      },
    ],
  },
  "count-silence": {
    entryId: "count-silence",
    slices: [
      {
        start: { page: 67, text: "Contagem noturna dos participantes" },
        end: { page: 67, text: "Hora do silêncio" },
        includeStartHeading: true,
      },
      {
        start: { page: 67, text: "Hora do silêncio" },
        end: { page: 68, text: "Apagar as luzes" },
        includeStartHeading: true,
      },
    ],
  },
  "lights-out": {
    entryId: "lights-out",
    slices: [
      {
        start: { page: 68, text: "Apagar as luzes" },
        end: { page: 69, text: "Coordenadores Assistente" },
        includeStartHeading: false,
      },
    ],
  },
  "free-time": {
    entryId: "free-time",
    slices: [
      {
        start: { page: 80, text: "Tempo Livre dos Participantes" },
        endPage: 80,
        includeStartHeading: false,
      },
    ],
  },
  sacrament: {
    entryId: "sacrament",
    slices: [
      {
        start: { page: 72, text: "Reunião Sacramental" },
        endPage: 73,
        includeStartHeading: false,
      },
    ],
  },
  "morning-devotional": {
    entryId: "morning-devotional",
    slices: [
      {
        start: { page: 71, text: "Devocional matutino dos participantes" },
        end: { page: 72, text: "Desjejum" },
        includeStartHeading: false,
      },
    ],
  },
  "morning-meeting": {
    entryId: "morning-meeting",
    slices: [
      {
        start: {
          page: 71,
          text: "Reunião de coordenadores assistentes/ consultores",
        },
        end: { page: 71, text: "Devocional matutino dos participantes" },
        includeStartHeading: false,
      },
    ],
  },
  "sunday-school": {
    entryId: "sunday-school",
    slices: [
      {
        start: { page: 74, text: "Vem, e Segue-Me - Escola Dominical" },
        end: { page: 74, text: "Almoço" },
        includeStartHeading: false,
      },
    ],
  },
  "study-day3": {
    entryId: "study-day3",
    slices: [
      {
        start: { page: 91, text: "Estudo do Vem, e Segue-Me" },
        end: { page: 92, text: "Almoço/Ensaio Programa Musical" },
        includeStartHeading: false,
      },
    ],
  },
  "study-day4": {
    entryId: "study-day4",
    slices: [
      {
        start: { page: 98, text: "Estudo do Vem, e Segue-Me" },
        end: { page: 98, text: "Show de variedades" },
        includeStartHeading: false,
      },
    ],
  },
  "share-gospel": {
    entryId: "share-gospel",
    slices: [
      {
        start: { page: 75, text: "Atividade Compartilhar o Evangelho" },
        end: { page: 76, text: "Atividade Força dos Jovens" },
        includeStartHeading: false,
      },
    ],
  },
  "youth-strength": {
    entryId: "youth-strength",
    slices: [
      {
        start: { page: 76, text: "Atividade Força dos Jovens" },
        end: { page: 80, text: "Tempo Livre dos Participantes" },
        includeStartHeading: false,
      },
    ],
  },
  "evening-devotional": {
    entryId: "evening-devotional",
    slices: [
      {
        start: {
          page: 81,
          text: "Devocional com o Setenta / Presidente de Estaca",
        },
        end: { page: 82, text: "Jantar" },
        includeStartHeading: false,
      },
    ],
  },
  flags: {
    entryId: "flags",
    slices: [
      {
        start: { page: 84, text: "Preparação de faixas e grito de guerra" },
        end: { page: 85, text: "Manhã de jogos" },
        includeStartHeading: false,
      },
    ],
  },
  "games-morning": {
    entryId: "games-morning",
    slices: [
      {
        start: { page: 85, text: "Manhã de jogos" },
        end: { page: 91, text: "Estudo do Vem, e Segue-Me" },
        includeStartHeading: false,
      },
    ],
  },
  "education-devotional": {
    entryId: "education-devotional",
    slices: [
      {
        start: {
          page: 93,
          text: "Serão Vespertino do Casal Diretor: Educação e Autossuficiência",
        },
        end: { page: 94, text: "Atividade destinada ao “Family Search”" },
        includeStartHeading: false,
      },
    ],
  },
  "family-search": {
    entryId: "family-search",
    slices: [
      {
        start: { page: 94, text: "Atividade destinada ao “Family Search”" },
        end: { page: 94, text: "FSY Humano" },
        target: "CONSULTANTS",
        includeStartHeading: false,
      },
    ],
  },
  "fsy-human": {
    entryId: "fsy-human",
    slices: [
      {
        start: { page: 94, text: "FSY Humano" },
        end: { page: 94, text: "Orientações para o baile" },
        target: "CONSULTANTS",
        includeStartHeading: false,
      },
    ],
  },
  "dance-guidelines": {
    entryId: "dance-guidelines",
    slices: [
      {
        start: { page: 94, text: "Orientações para o baile" },
        end: { page: 94, text: "Jantar" },
        includeStartHeading: false,
      },
    ],
  },
  dance: {
    entryId: "dance",
    slices: [
      {
        start: { page: 95, text: "Diretrizes do baile da Conferência FSY" },
        end: {
          page: 96,
          text: "Refletir e analisar + Contagem dos participantes",
        },
        includeStartHeading: false,
      },
    ],
  },
  "variety-show-rehearsal": {
    entryId: "variety-show-rehearsal",
    slices: [
      {
        start: { page: 92, text: "Ensaio Show de Variedades" },
        end: { page: 93, text: "Serão Vespertino do Casal Diretor" },
        includeStartHeading: false,
      },
    ],
  },
  "variety-show": {
    entryId: "variety-show",
    slices: [
      {
        start: { page: 98, text: "Show de variedades" },
        endPage: 98,
        includeStartHeading: false,
      },
    ],
  },
  "family-devotional": {
    entryId: "family-devotional",
    slices: [
      {
        start: {
          page: 99,
          text: "Devocional vespertino do Casal Diretor – A Família: Proclamação ao Mundo",
        },
        end: { page: 101, text: "Atividade dos Rapazes e das Moças" },
        includeStartHeading: false,
      },
    ],
  },
  "family-proclamation": {
    entryId: "family-proclamation",
    slices: [
      {
        start: { page: 101, text: "Atividade dos Rapazes e das Moças" },
        end: { page: 104, text: "Ensaio final para o programa musical" },
        includeStartHeading: false,
      },
    ],
  },
  "musical-rehearsal": {
    entryId: "musical-rehearsal",
    slices: [
      {
        start: { page: 74, text: "Ensaio do Programa Musical" },
        end: { page: 75, text: "Atividade Compartilhar o Evangelho" },
        includeStartHeading: false,
      },
      {
        start: { page: 104, text: "Ensaio final para o programa musical" },
        end: { page: 104, text: "Programa musical/Devocional noturno" },
        includeStartHeading: false,
      },
    ],
  },
  "musical-devotional": {
    entryId: "musical-devotional",
    slices: [
      {
        start: { page: 104, text: "Programa musical/Devocional noturno" },
        end: { page: 106, text: "Reunião de testemunho" },
        includeStartHeading: false,
      },
    ],
  },
  testimonies: {
    entryId: "testimonies",
    slices: [
      {
        start: { page: 106, text: "Reunião de testemunho" },
        end: {
          page: 106,
          text: "Refletir e analisar + Contagem dos participantes",
        },
        includeStartHeading: false,
      },
    ],
  },
  connect: {
    entryId: "connect",
    slices: [
      {
        start: { page: 107, text: "Conecte-se" },
        end: { page: 108, text: "Apresentação de slides" },
        includeStartHeading: false,
      },
    ],
  },
  slides: {
    entryId: "slides",
    slices: [
      {
        start: { page: 108, text: "Apresentação de slides" },
        end: { page: 108, text: "Devocional “O que vou levar para casa”" },
        includeStartHeading: false,
      },
    ],
  },
  "take-home": {
    entryId: "take-home",
    slices: [
      {
        start: { page: 108, text: "Devocional “O que vou levar para casa”" },
        end: { page: 110, text: "Refletir e Analisar em companhia" },
        includeStartHeading: false,
      },
    ],
  },
};

export const NO_INSTRUCTIONS = [
  "Acordar e Se preparar para o dia",
  "Saída dos Participantes",
  "Staff deve se recolher",
];

export const ROLE_HEADINGS = {
  CONSULTANTS: "Consultores",
  ASSISTANT_COORDINATOR: "Coordenadores Assistentes",
  COORDINATOR: "Coordenadores",
  DIRECTOR: "Casal Diretor da Sessão",
} as const;

const ROLE_ALIASES: Record<string, keyof typeof ROLE_HEADINGS> = {
  consultor: "CONSULTANTS",
  consultores: "CONSULTANTS",
  "coordenador assistente": "ASSISTANT_COORDINATOR",
  "coordenadores assistente": "ASSISTANT_COORDINATOR",
  "coordenadores assistentes": "ASSISTANT_COORDINATOR",
  "consultores/ coordenadores assistentes": "CONSULTANTS",
  coordenador: "COORDINATOR",
  coordenadores: "COORDINATOR",
  "casal diretor": "DIRECTOR",
  "casal diretor da sessao": "DIRECTOR",
  "coordenador (rapaz/moca)": "COORDINATOR",
};

export function roleForHeading(text: string) {
  const normalized = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9/ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ROLE_ALIASES[normalized];
}
