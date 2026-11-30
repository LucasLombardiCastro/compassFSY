export const PUBLIC_NAV = [{ href: "/sobre", label: "Sobre" }] as const;

export const HERO_STATS = [
  { value: "40", label: "companhias" },
  { value: "+100", label: "voluntários" },
  { value: "6", label: "dias de evento" },
] as const;

export const AGENDA_WINDOW_EVENTS = [
  {
    id: "jantar",
    time: "18:00",
    endTime: "19:00",
    title: "Jantar",
    location: "Refeitório",
    tone: "orange",
    noPlanning: true,
    completed: false,
    planText: "",
  },
  {
    id: "mensagem",
    time: "19:15",
    endTime: "20:15",
    title: "Mensagem do Casal Diretor",
    location: "Auditório",
    tone: "cyan",
    noPlanning: false,
    completed: false,
    planText:
      "Abrir com uma dinâmica de boas-vindas e apresentar o tema do dia.",
  },
  {
    id: "reunioes",
    time: "20:30",
    endTime: "21:20",
    title: "Reuniões CA's e Consultores",
    location: "Salas 1–4",
    tone: "green",
    noPlanning: false,
    completed: true,
    planText:
      "Alinhar os consultores sobre os materiais e a condução de cada momento.",
  },
  {
    id: "oracao",
    time: "21:35",
    endTime: "22:00",
    title: "Reunião de Oração",
    location: "Capela",
    tone: "magenta",
    noPlanning: false,
    completed: false,
    planText: "",
  },
] as const;
