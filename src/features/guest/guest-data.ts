import { AGENDA_LOCATION, AGENDA_SCHEDULE } from "@/features/agenda/schedule";
import {
  buildConsultantCode,
  splitConsultantName,
} from "@/features/consultants/code";
import type {
  ActivityPlan,
  Company,
  CompanyConsultant,
  FsyEvent,
  Profile,
  ProfileRole,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Guest-mode dataset
// ---------------------------------------------------------------------------
// Pure, in-memory rows shaped exactly like the database tables so that every
// server page can reuse its existing transform logic and render a fully
// interactive demonstration without ever touching Supabase.
// ---------------------------------------------------------------------------

export const GUEST_PROFILE_ID = "aaaa0000-0000-4000-8000-000000000003";

const uuid = (prefix: string, n: number) =>
  `${prefix}0000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const companyId = (n: number) => uuid("c000", n);
const profileId = (n: number) => uuid("aaaa", n);
const eventId = (n: number) => uuid("eeee", n);
const consultantId = (n: number) => uuid("cccc", n);
const planId = (n: number) => uuid("dddd", n);

const CREATED = "2026-10-01T12:00:00.000Z";

interface CompanySeed {
  name: string;
  scripture: string;
  consultants: string[];
  male: number;
  female: number;
}

const COMPANY_SEEDS: CompanySeed[] = [
  {
    name: "Companhia Águias",
    scripture: "Mas os que esperam no Senhor renovarão as suas forças.",
    consultants: ["Ana Beatriz Souza", "Lucas Pereira", "Mariana Alves"],
    male: 5,
    female: 6,
  },
  {
    name: "Companhia Leões",
    scripture: "Sê forte e corajoso; não temas, nem te espantes.",
    consultants: ["Pedro Henrique Dias", "Sofia Martins", "Gabriel Nunes"],
    male: 7,
    female: 8,
  },
  {
    name: "Companhia Coragem",
    scripture: "Tudo posso naquele que me fortalece.",
    consultants: ["Isabela Ferreira", "Thiago Barbosa", "Helena Castro"],
    male: 5,
    female: 8,
  },
  {
    name: "Companhia Luz",
    scripture:
      "Vós sois a luz do mundo; não se pode esconder uma cidade edificada sobre um monte.",
    consultants: ["Felipe Gomes", "Larissa Cardoso", "Rafael Moreira"],
    male: 7,
    female: 6,
  },
  {
    name: "Companhia Fé",
    scripture: "Ora, a fé é o firme fundamento das coisas que se esperam.",
    consultants: ["Juliana Ribeiro", "Vinícius Costa", "Amanda Teixeira"],
    male: 5,
    female: 6,
  },
  {
    name: "Companhia Esperança",
    scripture:
      "Porque eu bem sei os pensamentos que tenho a vosso respeito, pensamentos de paz.",
    consultants: ["Bruno Carvalho", "Natália Santos", "Caio Mendes"],
    male: 7,
    female: 8,
  },
];

export function guestCompanies(): Company[] {
  return COMPANY_SEEDS.map((seed, i) => ({
    id: companyId(i + 1),
    name: seed.name,
    password_hash: "$2a$10$guestdemoonlyhashplaceholder000000000000000000",
    scripture: seed.scripture,
    assistant_coordinator_male_id: profileId(seed.male),
    assistant_coordinator_female_id: profileId(seed.female),
    created_at: CREATED,
  }));
}

export function guestConsultants(): CompanyConsultant[] {
  const rows: CompanyConsultant[] = [];
  const usedCodes = new Set<string>();
  let n = 0;
  COMPANY_SEEDS.forEach((seed, ci) => {
    seed.consultants.forEach((name) => {
      n += 1;
      const { firstName, lastName } = splitConsultantName(name);
      const code = buildConsultantCode(firstName, lastName, usedCodes);
      usedCodes.add(code);
      rows.push({
        id: consultantId(n),
        company_id: companyId(ci + 1),
        code,
        first_name: firstName,
        last_name: lastName,
        age: 19 + (n % 8),
        sex: firstName.toLowerCase().endsWith("a") ? "FEMALE" : "MALE",
        whatsapp: `551199999${String(n).padStart(4, "0")}`,
        consultant_name: name,
        created_at: CREATED,
      });
    });
  });
  return rows;
}

export function guestProfiles(): Profile[] {
  const people: { name: string; role: ProfileRole }[] = [
    { name: "Marcos Oliveira", role: "DIRECTOR" },
    { name: "Patrícia Oliveira", role: "DIRECTOR" },
    { name: "Felipe Santos", role: "COORDINATOR" },
    { name: "Juliana Costa", role: "COORDINATOR" },
    { name: "Rafael Lima", role: "ASSISTANT_COORDINATOR" },
    { name: "Camila Rocha", role: "ASSISTANT_COORDINATOR" },
    { name: "Bruno Almeida", role: "ASSISTANT_COORDINATOR" },
    { name: "Larissa Ferreira", role: "ASSISTANT_COORDINATOR" },
  ];
  return people.map((p, i) => ({
    id: profileId(i + 1),
    full_name: p.name,
    role: p.role,
    created_at: CREATED,
  }));
}

export function guestEvents(): FsyEvent[] {
  return AGENDA_SCHEDULE.map((seed, i) => ({
    id: eventId(i + 1),
    title: seed.title,
    start_time: `${seed.date}T${seed.start}:00-03:00`,
    end_time: `${seed.date}T${seed.end}:00-03:00`,
    location: AGENDA_LOCATION,
    color_code: seed.color,
    target_roles: seed.roles,
    is_separated: false,
    requires_planning: seed.requiresPlanning,
    created_at: CREATED,
  }));
}

const COMPANY_TEXTS = [
  "Abertura com oração e leitura do tema do dia. Cada consultor compartilha uma meta para a atividade.",
  "Dinâmica em duplas para quebrar o gelo, seguida de um desafio em equipe e reflexão final.",
  "Preparar materiais, dividir tarefas e ensaiar a apresentação. Foco em colaboração e respeito.",
  "Roteiro com estações rotativas: esporte, arte e serviço. Encerrar com um círculo de gratidão.",
  "Mensagem curta preparada pelos consultores e testemunho pessoal de um deles.",
  "Organizar a logística, conferir lista de presença e conduzir a atividade com energia contagiante.",
];

const PROFILE_TEXTS = [
  "Alinhar com os consultores o propósito da atividade e revisar o cronograma antes do início.",
  "Acompanhar de perto as companhias, registrar observações e apoiar quem estiver com dificuldade.",
  "Conduzir a reunião, distribuir os avisos e reservar um momento para ouvir a liderança.",
  "Preparar a mensagem e revisar as escrituras que serão compartilhadas com os jovens.",
];

function seedNumber(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 31 + seed.charCodeAt(i)) % 100000;
  }
  return h;
}

export function guestPlans(): ActivityPlan[] {
  const events = guestEvents();
  const companies = guestCompanies();
  const consultants = guestConsultants();
  const profiles = guestProfiles();
  const rows: ActivityPlan[] = [];
  let n = 0;

  for (const event of events) {
    if (!event.requires_planning) continue;

    if (event.target_roles.includes("CONSULTANTS")) {
      for (const company of companies) {
        const names = consultants
          .filter((c) => c.company_id === company.id)
          .map((c) => c.consultant_name);
        const indices = event.is_separated ? names.map((_, i) => i + 1) : [0];

        for (const index of indices) {
          n += 1;
          const seed = seedNumber(`${event.id}-${company.id}-${index}`);
          rows.push({
            id: planId(n),
            event_id: event.id,
            company_id: company.id,
            profile_id: null,
            consultant_index: index,
            planning_text: COMPANY_TEXTS[seed % COMPANY_TEXTS.length] ?? "",
            is_completed: seed % 5 !== 0,
            created_at: CREATED,
            updated_at: CREATED,
          });
        }
      }
    } else {
      for (const profile of profiles) {
        if (!event.target_roles.includes(profile.role)) continue;
        n += 1;
        const seed = seedNumber(`${event.id}-${profile.id}`);
        rows.push({
          id: planId(n),
          event_id: event.id,
          company_id: null,
          profile_id: profile.id,
          consultant_index: 0,
          planning_text: PROFILE_TEXTS[seed % PROFILE_TEXTS.length] ?? "",
          is_completed: seed % 4 !== 0,
          created_at: CREATED,
          updated_at: CREATED,
        });
      }
    }
  }

  return rows;
}
