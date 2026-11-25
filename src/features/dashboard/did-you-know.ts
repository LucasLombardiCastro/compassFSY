// Curiosidades exibidas no banner "Você Sabia?" da página inicial. O conteúdo
// resume orientações do Manual da Equipe FSY para lembrar a equipe do propósito
// da conferência sem substituir a leitura do manual.

export interface DidYouKnowFact {
  id: string;
  title: string;
  body: string;
  /** Origem resumida, exibida em letras pequenas no banner. */
  source: string;
}

export const DID_YOU_KNOW_FACTS: DidYouKnowFact[] = [
  {
    id: "proposito-fsy",
    title: "Qual é o objetivo do FSY?",
    body: "A conferência existe para ajudar os jovens a fortalecer a fé em Jesus Cristo e em Seu evangelho restaurado, sentir que pertencem a um grupo que os acolhe e continuar tendo experiências espirituais quando voltarem para casa.",
    source: "Manual da Equipe FSY, p. 6",
  },
  {
    id: "como-agir",
    title: "Como agir com os jovens?",
    body: "Eles precisam que você seja líder e mentor em primeiro lugar, professor em segundo e amigo em terceiro. Faça perguntas, deixe que falem e ouça de verdade — com os ouvidos e com o coração.",
    source: "Manual da Equipe FSY, p. 6",
  },
  {
    id: "significado-fsy",
    title: "O que significa FSY?",
    body: "FSY vem de For the Strength of Youth — em português, Para a Força dos Jovens. O programa convida cada participante a viver os padrões do evangelho e a crescer em força espiritual, social, física e intelectual.",
    source: "Manual da Equipe FSY",
  },
  {
    id: "cristo-no-centro",
    title: "O Salvador é o centro de tudo",
    body: "Mais importante do que cumprir o cronograma é ajudar cada jovem a se aproximar de Jesus Cristo. Planeje cada atividade pensando em como ela aponta para Ele.",
    source: "Manual da Equipe FSY",
  },
  {
    id: "pertencimento",
    title: "Um lugar para pertencer",
    body: "Muitos jovens chegam sem conhecer ninguém. Um sorriso, um nome lembrado e um grupo que os acolhe podem mudar a experiência inteira da semana.",
    source: "Manual da Equipe FSY",
  },
  {
    id: "exemplo",
    title: "O exemplo ensina mais",
    body: "Os jovens aprendem mais com o que a equipe faz do que com o que ela diz. Pontualidade, reverência e gentileza são lições que a companhia observa o tempo todo.",
    source: "Manual da Equipe FSY",
  },
];
