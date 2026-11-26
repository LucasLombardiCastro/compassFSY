import {
  CalendarDays,
  ClipboardList,
  FileDown,
  LayoutDashboard,
  type LucideIcon,
  ShieldCheck,
  Users2,
} from "lucide-react";

import { DISCLAIMER } from "@/lib/seo";

export const PUBLIC_NAV = [
  { href: "/", label: "Início" },
  { href: "/planejamento-fsy", label: "Planejamento" },
  { href: "/demo", label: "Demonstração" },
  { href: "/sobre", label: "Sobre" },
] as const;

export const FEATURES: {
  icon: LucideIcon;
  title: string;
  description: string;
  accent: string;
}[] = [
  {
    icon: CalendarDays,
    title: "Agenda dia a dia",
    description:
      "Mais de 90 atividades organizadas por dia, com horário, participantes e o tipo de planejamento de cada uma.",
    accent: "bg-brand-cyan/15 text-brand-cyanStrong",
  },
  {
    icon: ClipboardList,
    title: "Plano por atividade",
    description:
      "Planejamento conjunto para a companhia, individual por consultor ou apenas agenda quando não há o que planejar.",
    accent: "bg-brand-green/15 text-brand-green",
  },
  {
    icon: LayoutDashboard,
    title: "Progresso em tempo real",
    description:
      "A liderança acompanha o avanço de cada companhia e de cada CA em um painel único, sem planilhas paralelas.",
    accent: "bg-brand-magenta/15 text-brand-magenta",
  },
  {
    icon: FileDown,
    title: "Exportação em PDF",
    description:
      "Um documento pronto para imprimir e consultar offline durante o evento, com a identidade visual do FSY.",
    accent: "bg-brand-orange/15 text-brand-orange",
  },
  {
    icon: Users2,
    title: "Feito para a equipe",
    description:
      "Consultores, CAs, coordenadores e casal diretor entram com o próprio acesso e veem apenas o que precisam.",
    accent: "bg-brand-yellow/25 text-brand-ink",
  },
  {
    icon: ShieldCheck,
    title: "Modo visitante seguro",
    description:
      "Qualquer pessoa pode explorar o sistema com dados fictícios. Nenhuma alteração é gravada no banco.",
    accent: "bg-brand-cyan/15 text-brand-cyanStrong",
  },
];

export const AUDIENCE = [
  {
    title: "Consultores",
    description:
      "Veem a agenda da própria companhia, escrevem o plano de cada atividade e marcam o que já está pronto.",
  },
  {
    title: "Assistentes de coordenação",
    description:
      "Acompanham as companhias sob sua responsabilidade e ajudam a destravar o planejamento antes do evento.",
  },
  {
    title: "Coordenadores",
    description:
      "Enxergam o progresso de todas as companhias, identificam atrasos e alinham a equipe em um só lugar.",
  },
  {
    title: "Casal diretor",
    description:
      "Organizam mensagens, devocionais e orientações gerais, com uma visão consolidada do evento.",
  },
];

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Monte a agenda",
    description:
      "As atividades do evento ficam organizadas por dia, horário e público. Cada uma indica se precisa de planejamento.",
  },
  {
    step: "02",
    title: "Distribua os planos",
    description:
      "Consultores e liderança preenchem apenas as atividades que lhes dizem respeito, com validação no servidor.",
  },
  {
    step: "03",
    title: "Acompanhe e ajuste",
    description:
      "O painel mostra o que está concluído. A liderança intervém cedo, e o PDF garante a consulta offline no evento.",
  },
];

export const FAQ_ITEMS = [
  {
    question: "O que é o Compass FSY?",
    answer:
      "É uma ferramenta independente de planejamento para o FSY Campinas 2027. Ela reúne a agenda do evento, o plano de cada atividade e o progresso das companhias em um único lugar.",
  },
  {
    question: "Este site é oficial?",
    answer: DISCLAIMER,
  },
  {
    question: "Quando e onde acontece o FSY Campinas 2027?",
    answer:
      "O evento está previsto para os dias 5 a 10 de fevereiro de 2027, em Campinas (SP). O local exato e as orientações de inscrição devem ser confirmados nos canais oficiais do evento.",
  },
  {
    question: "Preciso de login para conhecer o sistema?",
    answer:
      "Não. A página de demonstração é pública e mostra uma prévia com dados fictícios. Para explorar o sistema completo, use o botão “Conhecer em Modo Visitante” na tela de entrada.",
  },
  {
    question: "O que é o Modo Visitante?",
    answer:
      "É uma sessão somente leitura. Você navega pela agenda, pelo painel e pelo planejamento como se fosse da equipe, mas todas as gravações são bloqueadas no servidor.",
  },
  {
    question: "Meus dados ficam salvos?",
    answer:
      "No Modo Visitante, não. Os dados exibidos são fictícios e nenhuma alteração é enviada ao banco. No uso real, o acesso é individual e restrito à equipe do evento.",
  },
];

export const DEMO_STATS = [
  { label: "Companhias", value: "6" },
  { label: "Consultores", value: "18" },
  { label: "Atividades", value: "90+" },
  { label: "Dias de evento", value: "5" },
];

export const DEMO_AGENDA = [
  {
    time: "18:00",
    title: "Jantar",
    detail: "Sem planejamento",
    tone: "orange",
  },
  {
    time: "19:15",
    title: "Mensagem do Casal Diretor",
    detail: "Planejamento conjunto",
    tone: "cyan",
  },
  {
    time: "20:30",
    title: "Reuniões CA's e Consultores",
    detail: "Planejamento conjunto",
    tone: "green",
  },
  {
    time: "21:35",
    title: "Reunião de Oração",
    detail: "Planejamento da liderança",
    tone: "magenta",
  },
  {
    time: "22:00",
    title: "Staff deve se recolher",
    detail: "Sem planejamento",
    tone: "ink",
  },
] as const;

export const DEMO_COMPANIES = [
  { name: "Companhia Águias", progress: 82 },
  { name: "Companhia Leões", progress: 74 },
  { name: "Companhia Coragem", progress: 91 },
] as const;

export const PLANNING_CHECKLIST = [
  {
    phase: "Antes do evento",
    description:
      "O planejamento começa semanas antes. O objetivo é chegar ao FSY com o papel de cada pessoa claro.",
    items: [
      "Leia a agenda completa e identifique as atividades da sua companhia.",
      "Revise o manual da equipe e as orientações dos coordenadores.",
      "Alinhe com a dupla de consultores quem conduz cada momento.",
      "Liste materiais, dinâmicas e textos que precisam ser preparados.",
      "Confirme horários de chegada, check-in e reuniões de liderança.",
    ],
  },
  {
    phase: "Durante o evento",
    description:
      "A rotina é intensa. O plano precisa ser fácil de consultar e rápido de atualizar.",
    items: [
      "Confira a agenda do dia antes do desjejum.",
      "Registre o que foi concluído para a liderança acompanhar.",
      "Ajuste o plano quando o horário ou o local mudarem.",
      "Apoie os consultores que estiverem com dificuldade.",
      "Reserve alguns minutos à noite para revisar o dia seguinte.",
    ],
  },
  {
    phase: "Depois do evento",
    description:
      "O registro final ajuda a liderança a prestar contas e a melhorar a próxima edição.",
    items: [
      "Feche as atividades que ainda estiverem pendentes no painel.",
      "Anote o que funcionou e o que precisa mudar.",
      "Compartilhe aprendizados com os coordenadores.",
      "Guarde o PDF final como registro do planejamento.",
    ],
  },
];

export const ROLE_GUIDE = [
  {
    role: "Consultores",
    responsibility:
      "Planejam e conduzem as atividades da companhia. No sistema, escrevem o plano e marcam a conclusão.",
  },
  {
    role: "Assistentes de coordenação",
    responsibility:
      "Acompanham as companhias sob sua responsabilidade, orientam os consultores e ajudam a resolver pendências.",
  },
  {
    role: "Coordenadores",
    responsibility:
      "Monitoram o progresso geral, distribuem orientações e garantem que o planejamento esteja pronto a tempo.",
  },
  {
    role: "Casal diretor",
    responsibility:
      "Conduzem mensagens, devocionais e a direção espiritual do evento, com apoio do painel consolidado.",
  },
];
