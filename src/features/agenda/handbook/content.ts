import type {
  HandbookBlock,
  HandbookEntry,
  HandbookEventRule,
} from "@/features/agenda/handbook/types";

// ---------------------------------------------------------------------------
// Manual da Equipe FSY Campinas 2027 — excerpts curated from
// `Manual_Equipe.pdf`. This is a one-time extraction: the app never parses the
// PDF at runtime. Keep page references and wording close to the source so the
// content can be audited against the manual.
// ---------------------------------------------------------------------------

const MEALS_OVERVIEW: HandbookBlock[] = [
  {
    kind: "paragraph",
    text: "A hora da refeição é uma ótima oportunidade para **conhecer seus jovens** e ajudá-los a se sentirem à vontade. Durante todas as refeições, toda a equipe deve ajudar os jovens a se comportarem de modo adequado e permanecerem nas áreas permitidas.",
  },
  {
    kind: "list",
    items: [
      "Dê um bom exemplo. Não incentive nem faça parte de comportamentos inadequados, como brincadeiras e competições com comida.",
      "Lembre aos jovens de serem respeitosos com os outros grupos no refeitório.",
      "Mantenha a área de jantar limpa.",
      "Incentive os integrantes da sua companhia a comerem juntos para construir um senso de união. Se os participantes quiserem comer com um amigo ou parente de outra companhia, respeite a escolha deles.",
      "Lembre aos jovens de que os integrantes da companhia irão juntos para a aula da noite no lar.",
    ],
  },
];

const ENTRIES: HandbookEntry[] = [
  {
    id: "welcome-message",
    title: "Mensagem do casal diretor da sessão",
    pages: [36],
    overview: [
      {
        kind: "subheading",
        text: "Mensagem do casal diretor da sessão",
      },
      {
        kind: "paragraph",
        text: "Receba **aperfeiçoamento espiritual** em preparação para a sessão do FSY. Essa é uma **reunião obrigatória para toda a equipe** da conferência FSY. Por favor, não se atrase e faça anotações.",
      },
    ],
    sections: {},
  },
  {
    id: "day-zero-meetings",
    title: "Grupo de debate de coordenadores assistentes e consultores",
    pages: [36, 37, 38],
    overview: [
      {
        kind: "paragraph",
        text: "Fortaleça o relacionamento com os outros consultores e os coordenadores assistentes que lhe foram designados. Ao longo da semana, os coordenadores assistentes se reunirão com os consultores que eles supervisionam. Os coordenadores assistentes vão definir as expectativas da conferência FSY, ajudar os consultores a estabelecerem metas para a semana e responder perguntas.",
      },
    ],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Planejamento e entrevistas com os consultores",
          },
          {
            kind: "paragraph",
            text: "Receba as **designações do seu grupo do consultor e da sua companhia**, conheça seu(s) consultor(es) adjunto(s), defina o local de encontro da sua companhia e estabeleça as metas da semana. Os pontos a seguir podem ajudar no seu planejamento:",
          },
          {
            kind: "list",
            items: [
              "Apresentem-se e troquem os números de telefone, se aplicável. Faça uma das seguintes atividades ou outra atividade semelhante para vocês se familiarizarem melhor:",
              "Compartilhe o que você ama em 60 — Faça uma lista das coisas que você ama em 60 segundos.",
              "Mostrar e contar — Revezem-se para escolher e compartilhar entre si três fotos do celular que ajudem vocês a se descrever.",
              "Igual/Diferente — Encontre três semelhanças e três diferenças entre você e seu(s) consultor(es) adjunto(s).",
              "Estabeleça algumas metas de consultor adjunto.",
              "Converse sobre como chegar pontualmente a todas as atividades.",
              "Converse sobre seus estilos pessoais de ensino e como podem ensinar juntos de modo eficaz.",
              "Converse sobre a melhor maneira de apoiar uns aos outros. Converse sobre diferentes estilos de comunicação e como você prefere receber críticas construtivas.",
              "Converse sobre como elevar e edificar os jovens.",
              "Defina quem vai conduzir as seguintes atividades: nome e escritura da companhia durante a atividade “Conheça sua companhia”; estabelecer metas durante a noite no lar; estudo diário do evangelho; debate sobre reverência e testemunho; a atividade “O que vou levar para casa da companhia” no 5º dia.",
              "Defina um local de encontro que seja acessível e fácil de encontrar para todos os jovens de sua companhia. Esse local será usado para certas atividades como “Conheça sua companhia”, “O que vou levar para casa da companhia”, para o estudo do evangelho e muitas outras. Avalie se seu grupo precisa de um segundo local de encontro para se reunir para atividades, refeições ou bailes.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "leader-meeting",
    title: "Reunião de coordenadores e coordenadores assistentes",
    pages: [69],
    sections: {
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Essa reunião permite que a equipe se reúna para **breves conselhos, esclarecimentos e oração**.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Essa reunião, que **não deve durar mais do que 10 a 15 minutos**, deve ser realizada quando os coordenadores e todos os coordenadores assistentes puderem participar. Realize essa reunião _depois que as luzes estiverem apagadas_ e a mantenha breve para que todos os membros presentes possam ir dormir. Debatam as questões que sejam relevantes para todos os membros da equipe na primeira parte da reunião.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Essa reunião é uma **breve visão geral das atividades do dia** e um debate sobre o que vai acontecer no dia seguinte. Sua presença nessa reunião **edifica a união da equipe** e pode ser de grande valor para todos. Certifique-se de que a reunião seja objetiva, positiva e curta.",
          },
        ],
      },
    },
  },
  {
    id: "staff-meeting",
    title: "Reunião da equipe",
    pages: [39, 40, 41],
    overview: [
      {
        kind: "paragraph",
        text: "Essa é a última reunião da equipe antes do início da sessão. Chegue no horário e preste atenção em qualquer mudança na agenda, nas informações específicas da sessão e em outros avisos. Esperamos que você se sinta incentivado e animado para a conferência!",
      },
    ],
    sections: {
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "list",
            items: [
              "Seja pontual.",
              "Certifique-se de que todos os consultores se sintam bem-vindos e incluídos.",
              "Esteja preparado para dizer aos consultores o que eles precisam saber sobre tarefas específicas.",
              "Os coordenadores assistentes encarregados da distribuição de materiais e do check-in devem lembrar aos consultores quando e onde eles devem se reunir.",
              "Anuncie o local dos testes de seleção de cantores.",
              "Anuncie o local do ensaio de dança.",
            ],
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Dirija essa reunião. Traga equipamentos e alto-falantes para tocar a música tema para a equipe cantar, se possível.",
          },
          {
            kind: "subheading",
            text: "Programação sugerida",
          },
          {
            kind: "list",
            items: [
              "Dê as boas-vindas à equipe e apresente uma visão geral do objetivo da reunião.",
              "Expresse seu entusiasmo e expectativa pela conferência.",
              "Oração de abertura.",
              "Apresentações: apresente a equipe de logística ou os funcionários do estabelecimento que estiverem participando da reunião; dê as boas-vindas aos coordenadores assistentes e coordenadores de bem-estar e peça que cada um informe sua função e qualquer instrução necessária.",
              "Peça aos administradores de inclusão que debatam os procedimentos e forneçam suas informações de contato.",
              "Convide as equipes de consultores para se apresentarem rapidamente.",
              "Anuncie mudanças no cronograma ou nas funções e tarefas.",
              "Verifique os procedimentos de emergência específicos da sessão, inclusive os locais alternativos das reuniões de emergência.",
              "Instruções sobre o check-in.",
              "Pergunte se o casal diretor da sessão deseja falar brevemente com a equipe.",
              "Cante a música tema dos jovens.",
              "Oração de encerramento.",
            ],
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Estejam prontos para compartilhar uma **mensagem de cinco minutos de incentivo** para a equipe.",
          },
          {
            kind: "quote",
            text: "Além de mostrar o caminho para os jovens pelo exemplo, nós os conduzimos quando compreendemos o coração deles e trilhamos com eles o caminho do evangelho. Para realmente compreender o coração deles, precisamos fazer mais do que apenas estar no mesmo lugar (…). Precisamos planejar e aproveitar momentos de ensino que deixem uma impressão marcante e duradoura na mente e no coração deles (…). Para que nossas interações com os jovens realmente toquem o coração deles, temos que dar atenção a eles (…). O mais importante é que façamos perguntas, deixemos que falem, e depois, tenhamos a disposição de ouvir — sim, ouvir — e ouvir um pouco mais, com nossos ouvidos espirituais!",
            attribution:
              "Robert D. Hales, “Nosso dever para com Deus: A missão dos pais e líderes para com a nova geração”, A Liahona, maio de 2010, pp. 95, 96",
          },
        ],
      },
    },
  },
  {
    id: "check-in",
    title: "Check-in",
    pages: [42, 43, 44, 45],
    overview: [
      {
        kind: "paragraph",
        text: "Dê as boas-vindas, prepare e anime todos os jovens para a conferência FSY. Durante todo o check-in, **seja profissional e acolhedor**. Cause uma boa primeira impressão sendo extrovertido e amigável. Seja vigilante e prestativo durante o check-in.",
      },
    ],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "list",
            items: [
              "**Sempre comece no horário.**",
              "Anime os jovens, mas evite ser barulhento demais.",
              "Responda corretamente às perguntas dos participantes, pais e líderes. Perguntas sobre inscrição no local ou troca de quarto devem ser encaminhadas aos coordenadores, ao casal diretor da sessão ou à equipe de logística no centro de apoio.",
              "Ao distribuir os materiais, seja amigável e gentil com os jovens. Diga a cada participante para onde ir ou oriente-os na fila de check-in, explicando brevemente o que cada coisa significa.",
              "**Não dê pulseiras nem outros materiais a pessoas que não estejam inscritas** na conferência FSY. Ao distribuir os crachás dos participantes, confira novamente o nome e verifique com o participante se todas as informações estão corretas.",
              "Após dar o crachá e o cordão aos participantes, coloque uma pulseira (se disponível) no pulso deles e explique a importância de mantê-la no braço.",
              "Lembre aos participantes de identificarem seus manuais e mantê-los em um lugar de fácil acesso durante toda a sessão.",
              "O check-in pode ser afetado pelas condições climáticas ou por circunstâncias excepcionais. Instruções diferentes serão dadas por um coordenador assistente, caso necessário.",
              "**Seja flexível** e esteja disposto a dar ajuda e apoio adicional.",
            ],
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "subheading",
            text: "Antes do check-in",
          },
          {
            kind: "list",
            items: [
              "Coloque alto-falantes e placas sinalizando a conferência FSY perto das entradas (se aplicável).",
              "Organize tendas, mesas e cadeiras para os centros de apoio, postos de inscrição no local do evento etc.",
              "Abra os materiais encaixotados e os distribua nas mesas.",
              "Organize crachás e outros itens fornecidos pela sessão, como pulseiras, bolsas, garrafas de água e assim por diante.",
              "Organize as camisetas por tamanho.",
              "Cole cartazes para conduzir os participantes à área de check-in e às filas corretas.",
              "Crie uma atmosfera positiva. Instale o equipamento de som e toque músicas animadas e edificantes (se aplicável).",
              "Os consultores devem se apresentar a você meia hora antes. Prepare-se para encarregá-los das diferentes áreas de trabalho.",
              "O check-in deve sempre começar no horário. Ajude os coordenadores com seus preparativos, se necessário.",
            ],
          },
          {
            kind: "subheading",
            text: "Durante o check-in",
          },
          {
            kind: "list",
            items: [
              "Mantenha-se alerta e prestativo para criar um ambiente acolhedor.",
              "Encaminhe qualquer dúvida sobre trocas de quartos ou grupos para os coordenadores no centro de apoio.",
              "Conheça os jovens e faça com que eles se sintam empolgados para a conferência FSY.",
              "Assim que for dispensado, deixe o check-in para chegar a tempo na atividade “Conheça seu consultor”.",
            ],
          },
          {
            kind: "subheading",
            text: "Depois do check-in",
          },
          {
            kind: "list",
            items: [
              "Expresse sua gratidão à equipe que ajudou durante o check-in.",
              "Embale todos os materiais extras e os devolva para a administração ou área de armazenamento.",
              "Materiais excedentes não devem ser entregues para membros da equipe que já tenham recebido seu material, mas sim guardados para o caso de os jovens danificarem ou perderem os originais.",
            ],
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Apoie o coordenador assistente responsável pela chegada dos participantes oferecendo ajuda e sugestões.",
          },
          {
            kind: "paragraph",
            text: "Pelo menos um coordenador deve permanecer no centro de apoio para ajudar participantes que tiverem perguntas ou preocupações.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Estejam na área de chegada para cumprimentar os participantes quando eles chegarem. Essa é uma oportunidade de conhecer os participantes de modo casual. Ajudem os coordenadores com situações mais delicadas, em especial com questões de vestuário e aparência.",
          },
        ],
      },
    },
  },
  {
    id: "know-consultant",
    title: "Conheça seu consultor",
    pages: [46, 47, 48, 49, 50],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Conheça seus jovens, fortaleça o seu relacionamento com eles e estabeleça expectativas. Essa é a primeira vez que você vai se encontrar e interagir com seus jovens. É uma oportunidade para ajudá-los a compreender os objetivos da conferência FSY e todas as suas oportunidades e experiências. Converse de forma clara sobre as normas, regras e maneiras pelas quais você lidará com problemas para que saibam o que é esperado deles. Lembre-se de que os jovens precisam que você seja **líder e mentor em primeiro lugar, professor em segundo, e amigo em terceiro**. Leve em consideração as instruções a seguir ao dirigir o _“Conheça seu consultor”_.",
          },
          {
            kind: "subheading",
            text: "Um tom de amor e bondade para convidar o Espírito",
          },
          {
            kind: "list",
            items: [
              "Apresente-se e expresse sua gratidão e entusiasmo por ser um consultor do FSY.",
              "Peça aos jovens que se apresentem e compartilhem algo divertido ou peculiar sobre si mesmos.",
              "Ajude seus jovens a entenderem o propósito da conferência FSY: eles vão fortalecer a fé em Jesus Cristo e em Seu evangelho restaurado, ter um sentimento de pertencimento e se tornar capazes de continuar tendo experiências espirituais em casa.",
              "Destaque a importância de estabelecer e alcançar metas pessoais e da companhia, participando espiritual e socialmente, respeitando as regras e fazendo boas escolhas.",
              "Incentive seus jovens a conversarem com você sobre preocupações que surgirem durante o FSY.",
            ],
          },
          {
            kind: "subheading",
            text: "Explicação dos itens da lista",
          },
          {
            kind: "paragraph",
            text: "Após as apresentações, peça aos jovens que abram o manual em “Conheça seu consultor”, na página 9. Explique cada item da lista. Quando tiver certeza de que eles entenderam as expectativas, peça que escrevam seus nomes e a data no final da página.",
          },
          {
            kind: "paragraph",
            text: "Aceitar e comprometer-se a honrar a “Segurança nas atividades da Igreja”. Explique cada uma das seis regras fornecidas na seção “Segurança nas atividades da Igreja”, na página 3 do manual do participante, e certifique-se de que os jovens entendam todas elas. Os jovens que se envolverem em qualquer conduta da lista devem ser mandados para casa imediatamente. Informe-os de que crimes e incidentes perigosos ou destrutivos poderão ser relatados às autoridades locais.",
          },
          {
            kind: "paragraph",
            text: "**Pulseira (se aplicável).** Os jovens devem usar a pulseira do FSY em todos os momentos! Elas indicam quais indivíduos fazem parte da sessão e dão aos participantes o direito de entrar em todas as atividades, incluindo refeições e bailes.",
          },
          {
            kind: "paragraph",
            text: "**Manual do FSY e guia Força dos Jovens.** Os participantes devem escrever seus nomes e o nome do consultor no Manual do Participante do FSY. Os participantes devem sempre manter o manual em um lugar de fácil acesso. Mostre a eles onde estão as programações diárias. Se um jovem for designado para um devocional matutino dos participantes, indique o dia e a página que ele precisa consultar.",
          },
          {
            kind: "paragraph",
            text: "**Respeito e responsabilidade.** Os jovens devem demonstrar respeito por si mesmos, pelos outros jovens, pela equipe e pelo ambiente ao seu redor. **Bullying não será tolerado.** Seja educado, gentil e respeitoso com todos. Trate com respeito os bens e as instalações, deixando tudo em condições melhores do que estava antes de sua chegada.",
          },
          {
            kind: "list",
            items: [
              "Os jovens são responsáveis por todos os seus pertences pessoais e não devem pedir à equipe do FSY para guardar seus celulares ou cuidar de qualquer outro objeto pessoal. As conferências FSY não são responsáveis por pertences perdidos, quebrados ou danificados de nenhum participante.",
              "Examine as diretrizes em “Assumir o controle da tecnologia”, na página 5 do manual do participante. Os participantes têm idade o suficiente para cuidar de seus próprios aparelhos eletrônicos. Todos os jovens devem estabelecer seus próprios limites para usar a internet com segurança. Os celulares devem ser usados apenas em momentos e horários adequados.",
              "Eles podem ser utilizados para acessar as escrituras e os recursos de estudo do evangelho. (Observação para os consultores: mantenha sempre seu celular no modo vibratório para que você possa ser contatado por outros membros da equipe sempre que necessário.)",
              "Padrões de vestuário e aparência — Peça aos jovens que ponderem e se comprometam a seguir os princípios ensinados na seção “Seu corpo é sagrado” no guia Força dos Jovens (manual do participante, pág. 121).",
              "Cortesia em sala de aula — Mantenha a reverência e mostre respeito às outras pessoas. Durante as aulas e os devocionais, aguarde até depois da oração de encerramento para reunir seus pertences.",
              "Cortesia no local e nas instalações — Respeite todas as instalações e dormitórios. Participantes do sexo oposto não são permitidos no dormitório.",
            ],
          },
          {
            kind: "subheading",
            text: "Normas de saúde e segurança",
          },
          {
            kind: "paragraph",
            text: "A saúde e a segurança dos participantes são muito importantes. Peça-lhes que não façam nada potencialmente perigoso a si mesmos ou a outras pessoas, como compartilhar medicamentos, subir em árvores, dar saltos mortais, pular de janelas ou escadas, entre outros.",
          },
          {
            kind: "list",
            items: [
              "Supervisão de um consultor. Para a segurança dos participantes, os jovens devem informar ao consultor sempre que precisarem sair de uma atividade para usar o banheiro, beber água ou cuidar de necessidades pessoais. Após cuidarem de suas necessidades, os jovens devem retornar e avisar ao consultor. Se um dos jovens precisar sair das imediações, dois membros da equipe devem acompanhá-lo ou um membro da equipe deve acompanhar de dois a quatro jovens. Os consultores não podem ficar sozinhos com um único participante.",
              "Apagar as luzes. Todas as noites, entre 22h10 e 22h30 (dependendo do cronograma do dia), os participantes devem estar em seus quartos com as luzes apagadas. Certifique-se de que seus jovens saibam onde fica seu dormitório para que possam encontrá-lo em caso de emergência.",
              "Contagem dos participantes. A contagem dos participantes é feita periodicamente ao longo do dia. Conte os jovens sempre antes de começar uma atividade. Ajude os participantes a entenderem que é importante para a equipe saber onde eles estão em todos os momentos.",
              "Não saia da conferência FSY. Em geral, o FSY está restrito às instalações e ao local onde está sendo realizado. Pergunte a seu coordenador assistente quais são os limites de sua sessão. Os participantes não podem sair sem seguir as normas e os procedimentos de check-out estabelecidos para sua sessão em específico.",
              "Protocolo para emergências. Em caso de emergência, oriente seus jovens a se apresentarem ao membro da equipe da conferência FSY mais próximo.",
            ],
          },
          {
            kind: "subheading",
            text: "Participe de forma engajada na conferência FSY!",
          },
          {
            kind: "list",
            items: [
              "Devocionais dos participantes: Explique o que são os devocionais dos participantes e escolha os jovens que serão responsáveis pelos devocionais do 2º ao 5º dia. Incentivamos que os participantes ensinem em duplas, mas eles também podem ensinar sozinhos, se necessário. O melhor momento para se preparar é durante o tempo livre e a hora do silêncio.",
              "Refletir e analisar: Explique brevemente o “Refletir e analisar” para que os jovens possam se preparar para compartilhar suas ideias e experiências.",
              "Show de variedades: Apoie de forma positiva e animada os jovens que participarão do show de variedades.",
              "Programa musical: Convide os jovens a participar do programa musical. Peça para escreverem o local dos ensaios em seus manuais.",
              "“A Família: Proclamação ao Mundo”: Divida os jovens em duplas ou trios. Há vários tópicos de debate para essa atividade, então você pode pedir a cada trio ou dupla que fique responsável por dois ou três tópicos de estudo, leia o material e ensine o que aprendeu aos outros jovens.",
            ],
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "list",
            items: [
              "Dê uma volta pela área de check-in para se certificar de que todos os jovens estão encontrando o local onde estão seus consultores.",
              "Ajude a receber os que chegarem atrasados e guarde os materiais que restarem.",
              "Informe aos consultores os jovens que não vão participar.",
            ],
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Observe as aulas dos consultores, se desejar.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Sintam-se livres para participar da atividade “Conheça seu consultor”. Apresentem-se e conheçam os jovens, mas reconheçam que essa é a primeira oportunidade para os consultores e os jovens desenvolverem uma conexão, e os consultores têm pouco tempo e muitas coisas para fazer.",
          },
        ],
      },
    },
  },
  {
    id: "know-company",
    title: "Conheça sua companhia",
    pages: [51, 52, 53, 54, 55, 56],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Preparação",
          },
          {
            kind: "paragraph",
            text: "Reúnam-se no local de encontro da sua companhia para que os participantes possam conhecer uns aos outros.",
          },
          {
            kind: "list",
            items: [
              "À medida que eles se entrosam e se conhecem, você deve conhecer os jovens dos grupos dos consultores adjuntos.",
              "Continue sendo positivo e encorajador mesmo que a atividade seja um pouco constrangedora no início. Esteja disposto a sair de sua zona de conforto para que seus jovens se sintam mais à vontade para participar e ser eles mesmos.",
              "Seja proativo, envolvido e inclusivo com todos os jovens. Ajude-os a se conhecer, entrosar-se e conversar uns com os outros.",
              "Observe as necessidades dos jovens e as interações deles para que você consiga facilitar essa atividade.",
            ],
          },
          {
            kind: "quote",
            text: "Todos nós precisamos sentir a mão calorosa da amizade (…). Que trabalhemos lado a lado com o Senhor da vinha, dando ao Deus e Pai de todos nós um auxílio em Sua exaustiva tarefa de responder a orações, prover consolo, secar lágrimas e fortalecer os joelhos enfraquecidos. Se fizermos isso, estaremos mais próximos de sermos os verdadeiros discípulos de Cristo que devemos ser.",
            attribution:
              "Jeffrey R. Holland, “Estar com [eles] e fortalecê-los”, Liahona, maio de 2018, pp. 102, 103",
          },
          {
            kind: "subheading",
            text: "Jogos de apresentação",
          },
          {
            kind: "paragraph",
            text: "Para realizar alguns jogos de apresentação, divida a companhia em grupos menores e mude os integrantes dos grupos de vez em quando para torná-los mais variados e fáceis de gerenciar.",
          },
          {
            kind: "subheading",
            text: "O denominador comum",
          },
          {
            kind: "paragraph",
            text: "Divida sua companhia em grupos de três pessoas. Peça a cada grupo que encontre algo que tenham em comum e algo que torne cada pessoa única. Por exemplo, todos no grupo têm um cachorro em casa, mas cada um tem uma sobremesa favorita diferente.",
          },
          {
            kind: "subheading",
            text: "Splat!",
          },
          {
            kind: "paragraph",
            text: "A companhia forma um círculo. Os participantes se apresentam a quem estiver dos seus lados esquerdo e direito. Escolha o primeiro “chamador”. Essa pessoa irá para o centro do círculo. O “chamador” estica os braços à frente com as palmas das mãos se tocando e aponta na direção de uma pessoa no círculo, dizendo “Splat, (nome da pessoa)!”. Essa pessoa se abaixa e as duas pessoas ao lado dela têm que juntar as mãos e dizer apontando uma para a outra “Splat, (nome da pessoa)!”. Quem disser o nome da outra por último vai para o centro do círculo e se torna o “chamador”. Se elas falarem ao mesmo tempo, podem permanecer no círculo e o “chamador” deve tentar mais uma vez. Grite “misturar” depois de algumas rodadas para que os participantes troquem de posição. Você também pode adicionar mais chamadores à medida que o jogo avança.",
          },
          {
            kind: "subheading",
            text: "Nó humano",
          },
          {
            kind: "paragraph",
            text: "Peça para os participantes da sua companhia formarem um círculo. Cada participante deve esticar ambas as mãos e segurar duas outras mãos de forma aleatória, o que irá criar um grande nó humano. Incentive os jovens a trabalharem em equipe para desembaraçar o nó sem ninguém soltar a mão de ninguém. Os consultores não devem participar do nó, mas devem ficar ao lado incentivando os jovens.",
          },
          {
            kind: "subheading",
            text: "Dança sem cadeira",
          },
          {
            kind: "paragraph",
            text: "Os participantes formam um círculo e ficam ombro a ombro, sem deixar muito espaço. Um jovem é escolhido para ir para o meio do círculo e diz uma frase sobre si mesmo. Por exemplo: “Eu gosto de jogar basquete” ou “Eu já quebrei um osso”. Ele deve dizer apenas uma frase. Todos os que estão no círculo que também gostam de basquete ou que já quebraram um osso, por exemplo, têm que sair do seu lugar e ocupar um dos espaços deixados por outro participante que também saiu. O jovem do meio tenta tomar o lugar de alguém durante as trocas. Quem sobrar sem lugar fica no meio e recomeça o processo, falando outra frase.",
          },
          {
            kind: "subheading",
            text: "Nome e escrituras da companhia",
          },
          {
            kind: "paragraph",
            text: "A escritura de sua companhia será designada pelos coordenadores da sessão com antecedência. O nome tem um propósito importante, então incorpore-o em sua sessão o máximo que puder. Isso vai manter sua companhia unida e ajudar os integrantes a aprender mais sobre o Salvador. Leiam juntos as escrituras de sua companhia e, em seguida, vocês terão a oportunidade de escolher juntamente com os jovens o nome da sua companhia. Converse sobre o que o nome da companhia significa para os jovens, usando a escritura para guiar o debate. Pergunte como a compreensão desse nome vai impactar a experiência deles.",
          },
          {
            kind: "subheading",
            text: "Elaborar metas",
          },
          {
            kind: "paragraph",
            text: "Estabelecer metas mantém a companhia unida, motivando e direcionando cada jovem a fazer escolhas sábias durante a sessão do FSY. Acompanhe diariamente as metas pessoais e da companhia, incentivando e elogiando os participantes à medida que eles progridem. No 5º dia, durante a revisão das metas estabelecidas, você vai analisar o progresso dos jovens e incentivá-los a estabelecer metas para levar as experiências do FSY para casa.",
          },
          {
            kind: "list",
            items: [
              "Ajude os jovens a reconhecer que as escolhas que fazem todos os dias os ajudam a permanecer no caminho do convênio rumo à vida eterna.",
              "Estabeleça metas que promovam a união, o serviço e o crescimento espiritual ao longo da semana.",
              "Em espírito de oração, se prepare e converse com seu consultor adjunto sobre como tornar essa atividade mais fácil. Você apenas guiará o debate — os próprios jovens irão determinar as metas da companhia.",
              "Estude as seguintes referências e prepare-se espiritualmente para ensinar de forma eficaz: Jeffrey R. Holland, “Sede vós pois perfeitos — No final”, Liahona, novembro de 2017; M. Russell Ballard, “Retornar e receber”, A Liahona, maio de 2017; Dieter F. Uchtdorf, “Você pode fazer isso agora!”, A Liahona, novembro de 2013; Dieter F. Uchtdorf, “Ser genuínos”, A Liahona, maio de 2015.",
              "Ensine os jovens a registrarem as metas pessoais e as metas da companhia no manual do participante.",
              "Use o “Padrão de crescimento” como um esquema para o debate: descobrir, planejar, agir, refletir e comemorar.",
              "Ajude os jovens a pensar em ideias, debater e estabelecer metas usando o esquema descobrir, planejar e agir. Estabeleça metas que unifiquem e inspirem sua companhia.",
              "Incentive-os a orar pedindo inspiração e orientação antes de começarem, pois estabelecer metas é uma experiência sagrada quando envolvemos o Salvador.",
            ],
          },
          {
            kind: "subheading",
            text: "Conclusão",
          },
          {
            kind: "list",
            items: [
              "Reúna sua companhia e peça, sem pressioná-los, para que alguns voluntários compartilhem um objetivo pessoal.",
              "Caso se sinta inspirado, compartilhe a citação a seguir.",
            ],
          },
          {
            kind: "quote",
            text: "Mesmo aqueles que colocam o coração em metas divinas podem tropeçar de vez em quando, mas não vão ser derrotados. Creem nas promessas de Deus e confiam nelas. Vão se levantar novamente com uma resplandecente esperança em um Deus justo e na inspirada visão de um futuro grandioso. Sabem que podem fazer isso agora.",
            attribution:
              "Dieter F. Uchtdorf, “Você pode fazer isso agora!”, A Liahona, novembro de 2013, p. 57",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Esteja à disposição para ajudar os coordenadores e consultores conforme necessário. Crie uma atmosfera de união e carinho entre os jovens à medida que eles se conhecem. Ajude os jovens a encontrar e aproveitar, durante a conferência, oportunidades de estender a mão a outras pessoas com amizade, bondade e amor. Isso vai convidar o Espírito e fortalecer a companhia deles.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Observe as aulas dos consultores, se desejar.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Sintam-se livres para participar das atividades “Conheça sua companhia”. Apresentem-se e conheçam os jovens, mas reconheçam que essa é a primeira oportunidade para os consultores e os jovens desenvolverem uma conexão, e os consultores têm pouco tempo e muitas coisas para fazer.",
          },
        ],
      },
    },
  },
  {
    id: "orientation",
    title: "Orientação",
    pages: [56, 57, 58, 59],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "A orientação tem como objetivo **estimular os jovens para a semana**. Eles serão apresentados ao casal diretor da sessão, aos coordenadores, coordenadores assistentes, equipe médica e ao administrador de inclusão, além de receberem informações essenciais para as atividades futuras. A orientação deve criar um **senso de companhia e união** para a sessão.",
          },
          {
            kind: "list",
            items: [
              "Os consultores devem permanecer de pé e dançar para trazer empolgação, sempre observando os jovens até os coordenadores se levantarem para dar início à orientação.",
              "Sentar-se em uma cadeira próxima ao corredor é uma boa ideia para que você esteja ciente dos jovens que precisarem sair por qualquer motivo, como ir ao banheiro.",
              "Ajude os jovens a se empolgarem com o FSY. Não subestime o poder do exemplo que você dá! Vibre por tudo e por todos, e os jovens começarão a seguir seu exemplo.",
              "Os consultores podem aprender uma dança para apresentar na orientação.",
            ],
          },
          {
            kind: "note",
            text: "Durante a orientação (ou qualquer atividade grande em grupo), alguns jovens podem precisar ir ao banheiro. Peça a eles que se sentem primeiro antes de ir ao banheiro ou certifique-se de reservar assentos para que eles possam se sentar com sua companhia.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Essa reunião tem como propósito animar os jovens para a conferência FSY, apresentar a equipe e o casal diretor da sessão e compartilhar informações importantes para as próximas atividades. Também é um momento para edificar a união da sessão e das companhias.",
          },
          {
            kind: "list",
            items: [
              "Chegue na orientação pelo menos meia hora antes para ajudar conforme necessário. Comece a encaminhar os jovens para os assentos cerca de 10 a 15 minutos antes do início da orientação.",
              "Os coordenadores assistentes supervisionam os lugares ocupados pelos jovens em todos os grandes eventos. Procure uma forma de facilitar a passagem das companhias entre as cadeiras para que todos possam se sentar mais rapidamente.",
              "Depois que os jovens estiverem sentados, esteja alerta e disponível para ajudar durante toda a orientação. Você será apresentado durante essa reunião.",
            ],
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "list",
            items: [
              "Para evitar ao máximo dificuldades técnicas, vá cedo para a orientação. Repasse a programação inteira com o casal diretor da sessão.",
              "Como coordenador, você é responsável por garantir que toda a logística esteja em ordem. Comunique-se com o casal diretor da sessão para garantir que eles entendam seu papel e saibam quando devem subir ao palco.",
              "Caso esteja cuidando do audiovisual sozinho, reserve tempo suficiente para preparar tudo e assegurar-se de que tudo esteja funcionando.",
              "Certifique-se de que os coordenadores assistentes estejam preparados para a chegada dos participantes 10 a 15 minutos mais cedo, se aplicável.",
              "Antes de dispensá-los, certifique-se de fornecer todas as instruções que os jovens precisam para as brincadeiras, o jantar e para se reunirem com seu grupo para a aula da noite no lar.",
            ],
          },
          {
            kind: "subheading",
            text: "Programação da orientação",
          },
          {
            kind: "list",
            items: [
              "A equipe do FSY é convidada a dançar as coreografias enquanto os participantes chegam.",
              "Oração inicial.",
              "Apresentação: coordenadores, coordenadores assistentes, consultores e casal diretor da sessão.",
              "Conheça os participantes: quem veio de mais longe para chegar à conferência FSY? Quem viajou a distância mais curta? Outras perguntas.",
              "Se possível, mostre o vídeo “Prévia da semana” ou outro vídeo disponibilizado pelo Comitê Nacional ou Área Brasil.",
              "Apresente as diretrizes e os padrões gerais do FSY.",
              "O casal diretor da sessão apresenta “Segurança nas atividades da Igreja”.",
              "Mostre vídeos de divulgação do programa musical e do show de variedades e apresente os membros do FSY responsáveis por elas.",
              "Convide o casal diretor da sessão a compartilhar algumas ideias.",
              "Oração de encerramento.",
            ],
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "O propósito dessa reunião é ajudar os jovens a ficarem animados com a conferência à medida que conhecem os membros da equipe do FSY e começam a criar um senso de união. Chegue meia hora mais cedo para repassar os procedimentos de orientação com os coordenadores.",
          },
          {
            kind: "paragraph",
            text: "Você terá três designações durante a orientação: (1) fazer uma rápida apresentação sobre você e seu cônjuge, (2) apresentar “Segurança nas atividades da Igreja” e no fim (3) uma mensagem espiritual. O desafio na apresentação desses tópicos é manter a energia otimista e o entusiasmo da orientação, ao mesmo tempo em que se usa o tom sério que esses tópicos merecem.",
          },
        ],
      },
    },
  },
  {
    id: "home-evening-games",
    title: "Brincadeiras da Noite no Lar e debate de avaliação",
    pages: [60, 61, 62],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Escolha alguns dos seguintes jogos para jogar com sua companhia. Reserve de 5 a 10 minutos após cada jogo para realizar um debate de avaliação que permita aos jovens relacionar o jogo aos princípios do evangelho e aplicá-los no cotidiano. Não apresse o debate de avaliação, pois essas conversas preparam os jovens para fazer associações com o evangelho durante a conferência.",
          },
          {
            kind: "subheading",
            text: "Debate de avaliação das atividades",
          },
          {
            kind: "paragraph",
            text: "O debate de avaliação pode ajudar os jovens a relacionar os princípios da atividade aos princípios do evangelho.",
          },
          {
            kind: "list",
            items: [
              "Os jogos criam um ambiente seguro para ajudar os jovens a entender a aplicação do evangelho em todos os aspectos da vida e a fazer associações depois. Diga aos jovens que o debate de avaliação ocorrerá após o jogo.",
              "As habilidades para um debate de avaliação produtivo são semelhantes às habilidades necessárias para fazer perguntas eficazes, porém com alguns princípios a mais. Faça perguntas para conectar o jogo com a aplicação de ideias.",
              "Que aspecto do jogo você gostou? E qual não gostou? Que emoções sentiu durante o jogo? Que desafios você enfrentou?",
              "Peça ao grupo para aplicar as ideias ao evangelho e chame as pessoas que parecerem mais tocadas. Como esse jogo se aplica ao evangelho?",
              "Use perguntas de acompanhamento para suscitar uma reflexão mais aprofundada. Faça perguntas com propósito e ouça atentamente as respostas.",
              "Valide todas as respostas para aumentar a confiança dos participantes. Chame os participantes pelo nome ao agradecer e depois enfatize uma questão levantada por eles ou faça um resumo do que eles disseram.",
            ],
          },
          {
            kind: "subheading",
            text: "Opções de jogos",
          },
          {
            kind: "subheading",
            text: "Corrida de lagarta",
          },
          {
            kind: "paragraph",
            text: "Forme equipes do mesmo tamanho. Cada equipe pode ter cinco, sete ou nove jogadores, dependendo do tamanho de sua companhia. Organize as equipes em fileiras paralelas, todas atrás de uma linha de partida. Instrua os jovens a colocar as mãos nos ombros do membro da equipe à frente deles para formar uma “lagarta”. As equipes devem correr em direção à linha de chegada seguindo estas regras de movimento: a primeira pessoa na fila dá um salto para a frente, depois a próxima pessoa da fila também dá um pulo e assim sucessivamente, até que a última pessoa da fila dê o salto também. Depois que a última pessoa pular, ele ou ela deve gritar o nome de sua companhia. Então a equipe inteira pode pular para a frente ao mesmo tempo.",
          },
          {
            kind: "subheading",
            text: "Pique curativo",
          },
          {
            kind: "paragraph",
            text: "Delimite um perímetro para essa brincadeira. Selecione de cinco a dez participantes para correrem atrás dos outros jogadores e cerca de cinco para serem médicos. Os jogadores restantes serão os pacientes. Quando um participante é pego, ele deve “aplicar um curativo” colocando a mão exatamente no local onde foi tocado. Cada participante tem dois curativos (ambas as mãos). Caso um participante seja pego pela terceira vez, ele deve ficar parado e se sentar até que um médico toque nele e o “cure”. Os médicos não podem curar a si mesmos, mas podem curar os outros. Os médicos só podem curar jogadores que estão sentados.",
          },
          {
            kind: "subheading",
            text: "Toco venenoso",
          },
          {
            kind: "paragraph",
            text: "Todos os participantes devem formar um círculo e segurar os antebraços das pessoas à esquerda e à direita. Escolha um participante para ser o “toco venenoso” e peça a ele que fique parado no meio do círculo. Os participantes devem tentar “envenenar” os outros jogadores puxando o outro lado do círculo em direção ao “toco” no meio. Se algum participante do círculo tocar o toco, ele é envenenado e deve sair do círculo. O círculo ficará cada vez menor e os últimos quatro ou cinco jogadores não envenenados serão os vencedores.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Observe as companhias enquanto elas participam dos jogos e do debate de avaliação. Ajude, se necessário. Participar com os jovens de seus consultores ajuda você a formar um vínculo com eles. Caso surja alguma outra necessidade especial para o planejamento e a execução da noite no lar, os coordenadores a delegarão a você.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Observe as companhias enquanto elas participam dos jogos e fazem a avaliação. Ajude, se necessário. Esse é o momento ideal para criar um vínculo com a equipe e os jovens enquanto você participa com eles. Tenha um plano reserva para casos de condições climáticas adversas.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Conheçam os jovens e observem as brincadeiras, se possível.",
          },
        ],
      },
    },
  },
  {
    id: "home-evening-lesson",
    title: "Lição da noite no lar",
    pages: [62, 63],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "A noite no lar ensina a importância de **seguir os conselhos proféticos**, reforça a aplicação dos princípios do evangelho e segue um modelo tradicional de uma noite no lar. A noite no lar é onde o **tema anual dos jovens** é apresentado à conferência.",
          },
          {
            kind: "subheading",
            text: "Antes da reunião",
          },
          {
            kind: "list",
            items: [
              "Chegue cedo o suficiente para se sentar antes da noite no lar começar.",
              "Peça aos jovens que peguem as escrituras, o Manual do Participante do FSY e uma caneta antes da oração de abertura.",
              "Lembre-os de que somente após a oração de encerramento eles devem guardar os materiais.",
              "Para promover a reverência, permaneça de pé e fique de olho nos jovens até os coordenadores se levantarem para começar a reunião.",
              "Sente-se com sua companhia e aprenda com o casal diretor da sessão. Faça anotações e prepare possíveis perguntas para fazer durante a atividade “Refletir e analisar”.",
            ],
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Chegue cedo o suficiente para se sentar antes da noite no lar começar. Ajude a organizar os jovens e esteja disponível para ajudar no que for necessário.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Dirija essa reunião. Chegue cedo e comece no horário. Sente-se no palco com o casal diretor da sessão.",
          },
          {
            kind: "subheading",
            text: "Programação da noite no lar",
          },
          {
            kind: "list",
            items: [
              "Pianista (se aplicável) e regente.",
              "Abertura: boas-vindas; peça aos participantes que peguem suas escrituras, seus manuais e suas canetas para fazer anotações; hino de abertura; oração de abertura; anuncie a oração de encerramento.",
              "Passe o tempo para o casal diretor da sessão compartilhar sua mensagem.",
              "Avisos.",
            ],
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "O tempo destinado à lição da noite no lar deve focar no tema dos jovens do ano. Permaneça dentro do tempo.",
          },
        ],
      },
    },
  },
  {
    id: "meals",
    title: "Refeições",
    pages: [63, 64, 72, 74, 82, 94],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: MEALS_OVERVIEW,
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Mesmo que você esteja ocupado, **não pule refeições**. Lembre-se, você serve melhor os jovens se cuidar de seu bem-estar pessoal. Entre em contato com o pessoal da cozinha, se necessário, para ter certeza de que o FSY está fazendo as coisas da forma como eles gostariam. Entre em contato com o coordenador assistente responsável pelas refeições caso seja necessário.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Caso você seja o coordenador assistente responsável por supervisionar as refeições, ajude a manter os jovens em uma área limitada. Os demais coordenadores assistentes que foram designados para ajudar devem chegar **30 minutos mais cedo** e se apresentar a você.",
          },
        ],
      },
    },
  },
  {
    id: "meal-musical",
    title: "Almoço e ensaio do programa musical",
    pages: [74, 75],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Prioridade no almoço",
          },
          {
            kind: "paragraph",
            text: "Incentive seus jovens a participarem do programa musical. Os jovens que estiverem participando do programa musical devem **almoçar rapidamente**, por isso têm **prioridade na fila** e depois seguir para o ensaio do programa musical.",
          },
          ...MEALS_OVERVIEW,
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "subheading",
            text: "Ensaio do programa musical",
          },
          {
            kind: "paragraph",
            text: "Caso você seja o coordenador assistente responsável pelo Programa Musical, esteja no local do ensaio **com antecedência** e aguarde os consultores que vão te ajudar nas seletivas dos solistas, testemunhos e narradores para passar as devidas orientações.",
          },
        ],
      },
    },
  },
  {
    id: "reflect",
    title: "Refletir e analisar",
    pages: [64, 65, 66],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "_“Refletir e analisar”_ é um momento da noite para os jovens ponderarem e processarem as informações e experiências de seu dia e, por fim, reconhecerem o que o Pai Celestial está tentando ensinar a cada um deles. Para ajudá-los a internalizar o que aprenderam, eles podem registrar suas ideias e compartilhar suas experiências e testemunhos uns com os outros. Isso os ajuda a consolidar o que aprenderam e os prepara para receber mais revelações.",
          },
          {
            kind: "paragraph",
            text: "Um “Refletir e analisar” eficaz requer a **orientação do Espírito Santo**, que leva a verdade ao coração dos jovens e os inspira a mudar. Sua principal responsabilidade é **criar um ambiente em que o Espírito possa exercer uma influência maior**.",
          },
          {
            kind: "subheading",
            text: "Escrituras para estudo",
          },
          {
            kind: "list",
            items: [
              "Doutrina e Convênios 84:85",
              "Doutrina e Convênios 100:5–6",
              "2 Néfi 33:1",
            ],
          },
          {
            kind: "subheading",
            text: "Formato da atividade",
          },
          {
            kind: "list",
            items: [
              "Refletir (5 minutos): comece com um momento de reflexão em silêncio no qual os jovens anotam suas impressões sobre o dia na página do manual destinada a isso. Os consultores devem se esforçar para criar um ambiente de reverência.",
              "Analisar (15 minutos): os jovens podem compartilhar o que escreveram. Faça perguntas de acompanhamento que os ajudem a se aprofundar e envolver o restante do grupo no debate.",
              "O que vou levar para casa (5 minutos): peça que eles registrem medidas específicas que podem ser tomadas, tanto na conferência FSY quanto em casa, para aplicar o que foi aprendido naquele dia. Não pule essa parte.",
              "Avisos e oração (5 minutos): antes de orar com os jovens, dê os avisos ou lembretes finais, caso necessário.",
            ],
          },
          {
            kind: "subheading",
            text: "Avisos sugeridos",
          },
          {
            kind: "list",
            items: [
              "Os jovens que foram designados para o devocional dos participantes do 2º dia devem se preparar.",
              "Esteja totalmente preparado para o dia antes de ir ao devocional dos participantes.",
              "Comece a pensar em ideias para a bandeira e o grito de guerra da companhia.",
            ],
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Observe um consultor ensinando e facilitando o debate. Se possível, reúna-se com o consultor logo após o debate para fazer uma avaliação positiva e compartilhar maneiras construtivas de aperfeiçoamento.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Observe uma atividade “Refletir e analisar”, se desejar.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Assista a uma atividade “Refletir e analisar”. Embora sua participação seja sempre bem-vinda, lembre-se de que essa é uma oportunidade que o consultor tem de ensinar e dirigir o debate. Além disso, é fundamental garantir que os jovens tenham tempo suficiente para participar. Prefira observar.",
          },
        ],
      },
    },
  },
  {
    id: "reflect-company",
    title: "Refletir e analisar em companhia",
    pages: [110],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Último refletir e analisar",
          },
          {
            kind: "paragraph",
            text: "Esse último refletir e analisar deve ser feito **em companhia**. Aproveitem o momento para trocar contatos e tirar fotos, refletindo uma última vez sobre o que se comprometeram a mudar em suas vidas ao voltar para casa.",
          },
        ],
      },
    },
  },
  {
    id: "count-silence",
    title: "Contagem dos participantes, hora do silêncio e estudo pessoal",
    pages: [67, 68],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Contagem noturna dos participantes",
          },
          {
            kind: "paragraph",
            text: "Assim que voltarem ao dormitório à noite, **certifiquem-se de contar todos os seus jovens** e passar essa informação a seu coordenador assistente.",
          },
          {
            kind: "list",
            items: [
              "Lembre a seus jovens de prepararem o devocional matutino dos participantes, caso tenham sido designados para essa tarefa.",
              "Lembre-os de fecharem cortinas e persianas ou cobrirem as janelas de modo que ninguém consiga ver o interior do quarto.",
              "Lembre-os de não saírem dos dormitórios após a contagem dos participantes.",
            ],
          },
          {
            kind: "subheading",
            text: "Hora do silêncio",
          },
          {
            kind: "list",
            items: [
              "Permita que os jovens relaxem e os visitem, enquanto se preparam para dormir, mas não entrem em seus quartos a menos que estejam acompanhados de outro adulto. Peça que não causem tumulto.",
              "Seja paciente com atrasos inesperados e dê aos participantes tempo suficiente para se prepararem para dormir.",
              "Incentive os jovens a se prepararem para os devocionais dos participantes durante a hora do silêncio.",
              "Não vá ao seu próprio dormitório durante esse período. Em vez disso, fique em um local onde possa monitorar os quartos dos participantes e se certificar de que eles não saiam de seus dormitórios.",
              "No primeiro dia os jovens estão muito excitados com tudo. Explique que entende o sentimento, mas que a reverência e uma boa noite de sono permitirá que a experiência deles no dia seguinte não seja prejudicada.",
            ],
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Certifique-se, todas as noites, de que seus consultores informem a contagem dos participantes corretamente e sem se atrasar. Além de servir para contar cada jovem, a contagem dos participantes significa que todos estão em seus dormitórios e com as cortinas fechadas, se aplicável. Os jovens não devem sair de seus dormitórios após a contagem dos participantes.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Todas as noites, os coordenadores assistentes sob sua supervisão vão informá-lo da contagem de participantes. Isso é imprescindível para que todos os jovens sejam contabilizados. Se um coordenador assistente demorar muito para informar, pergunte educadamente se há algo que você possa fazer para ajudar. Se um jovem estiver faltando, entre em contato imediatamente com o casal diretor da sessão.",
          },
        ],
      },
    },
  },
  {
    id: "lights-out",
    title: "Apagar as luzes",
    pages: [68, 69],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Horário",
          },
          {
            kind: "paragraph",
            text: "As luzes serão apagadas às **22h10**. Diga a seus jovens que eles precisam de uma boa noite de sono para sentir plenamente o Espírito e ter uma boa experiência durante a conferência. Se algum jovem não colaborar, os consultores e coordenadores assistentes devem lhe ensinar os princípios e permitir que ele aja por si mesmo. Seja sensível e cauteloso. É permitido que os colegas de quarto conversem após as luzes serem apagadas, desde que não façam barulho e não perturbem os outros.",
          },
          {
            kind: "subheading",
            text: "Monitoramento",
          },
          {
            kind: "paragraph",
            text: "Informe seu coordenador assistente quando todas as luzes estiverem apagadas. Continue monitorando o dormitório dos jovens por **15 minutos** após a última luz ser apagada, a menos que você seja instruído de outra forma. Se necessário, os coordenadores e coordenadores assistentes podem estender a duração do monitoramento noturno.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "subheading",
            text: "Rotina noturna",
          },
          {
            kind: "paragraph",
            text: "Seja agradável ao enfatizar o apagar das luzes. Faça uma ronda em torno dos dormitórios para verificar se ainda há luzes acesas, encontre os consultores desses jovens e peça que eles cuidem da situação. **A partir das 22h10, mantenha contato com seus consultores** até que todas as luzes estejam apagadas. Envie uma mensagem aos coordenadores assim que os consultores tenham apagado as luzes. As reuniões noturnas só podem começar após todas as luzes terem sido apagadas (exceto em situações extremas, a critério do coordenador).",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "subheading",
            text: "Rotina noturna",
          },
          {
            kind: "paragraph",
            text: "Incentive os coordenadores assistentes a fazer com que as luzes sejam apagadas no horário, **falando com os consultores, não diretamente com os jovens**. Você deve receber, todas as noites, uma mensagem de texto de cada coordenador assistente informando que todas as luzes dos jovens já foram apagadas. As reuniões noturnas não devem começar até que todas as luzes estejam apagadas (exceto em circunstâncias extremas, a critério do coordenador).",
          },
        ],
      },
    },
  },
  {
    id: "free-time",
    title: "Tempo livre dos participantes",
    pages: [80],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Orientações gerais",
          },
          {
            kind: "paragraph",
            text: "Esse momento é uma ótima oportunidade para **passar um tempo com seus participantes e conhecê-los melhor**. Não é exigido que os consultores auxiliem durante o tempo livre, a menos que lhe seja pedido pelos líderes da sessão. Caso seja designado para ajudar, apresente-se ao coordenador assistente do tempo livre dos participantes para saber o seu local.",
          },
          {
            kind: "subheading",
            text: "Segurança dos jovens",
          },
          {
            kind: "paragraph",
            text: "Os consultores responsáveis pelo tempo livre dos participantes devem **permanecer em seus locais designados**. Os consultores devem garantir a segurança dos jovens, sempre se certificando de que eles estão se comportando de forma adequada e respeitosa e dentro das áreas estabelecidas para o FSY.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "subheading",
            text: "Mapa dos postos",
          },
          {
            kind: "paragraph",
            text: "Certifique-se de que os jovens permaneçam nas áreas permitidas durante o tempo livre deles. O coordenador assistente designado para o primeiro turno do tempo livre deve **elaborar um mapa** indicando onde os consultores encarregados do tempo livre devem se posicionar. Analise o mapa com os coordenadores para que ele seja avaliado e aprovado. Uma vez aprovado, passe o mapa para todos os membros da equipe encarregados dessa tarefa.",
          },
          {
            kind: "list",
            items: [
              "Receba os consultores à medida que eles se apresentarem para o tempo livre dos participantes.",
              "Direcione os consultores para os postos definidos onde eles devem permanecer para garantir a segurança dos jovens e evitar que eles ultrapassem as áreas permitidas.",
              "Os consultores designados para as áreas de atividades devem se certificar de que os jovens no local estejam se comportando de forma adequada e respeitosa.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "sacrament",
    title: "Reunião Sacramental",
    pages: [72, 73],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Esta reunião é presidida pelo **Setenta de Área** ou pelo **Presidente de Estaca** designado para a sessão. Os discursos são feitos pelos jovens e jovens adultos. O número musical pode ser apresentado pelos jovens adultos.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Esta reunião é presidida pelo **Setenta de Área** ou pelo **Presidente de Estaca** designado para a sessão. Os discursos são feitos pelos jovens e jovens adultos. O número musical pode ser apresentado pelos jovens adultos.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Esta reunião será presidida pelo Setenta de Área e **preferencialmente dirigida por um dos coordenadores**. Lembre-se de dar os anúncios do dia e repassar as atividades.",
          },
          {
            kind: "subheading",
            text: "Agenda da Reunião Sacramental",
          },
          {
            kind: "list",
            items: [
              "Pianista e regente.",
              "Abertura: boas-vindas; peça aos participantes que peguem suas escrituras, seus manuais e suas canetas, e se preparem para fazer anotações; hino de abertura; oração de abertura.",
              "Sacramento.",
              "Oradores: dois jovens e o Setenta de Área ou Presidente de Estaca.",
              "Encerramento: hino de encerramento e oração de encerramento.",
            ],
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Prepare a agenda ou delegue aos coordenadores, mantendo a devida supervisão. Esta reunião será presidida pelo Setenta de Área; certifique-se de que ele **aprovou a agenda previamente**.",
          },
        ],
      },
    },
  },
  {
    id: "morning-devotional",
    title: "Devocional matutino dos participantes",
    pages: [71],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Durante o devocional",
          },
          {
            kind: "paragraph",
            text: "Durante o devocional, os seus participantes terão a oportunidade de **ensinar e aprender** com os membros do grupo deles. As designações para todos os devocionais dos participantes devem ter sido feitas durante a atividade _“Conheça seu consultor”_.",
          },
          {
            kind: "subheading",
            text: "Depois do devocional",
          },
          {
            kind: "paragraph",
            text: "Depois do devocional, dê os avisos necessários. Revise rapidamente as atividades do dia e certifique-se de que os participantes saibam os lugares para onde devem se dirigir e quando devem chegar lá.",
          },
          {
            kind: "subheading",
            text: "Avisos sugeridos",
          },
          {
            kind: "list",
            items: [
              "Diga a seus jovens onde eles devem se reunir depois do almoço para a contagem dos participantes.",
              "Incentive os jovens a procurar e registrar ideias para compartilhar durante a atividade “Refletir e analisar”.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "morning-meeting",
    title: "Reunião de coordenadores assistentes/consultores",
    pages: [71],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Venha **vestido e pronto para sair**, pois você não terá tempo de terminar de se preparar mais tarde. Comece o dia **orando juntos**. Ouça atentamente os avisos e as instruções.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "As reuniões da manhã são oportunidades para **fortalecer seus consultores**. Use esse tempo com sabedoria. Ajude-os a começar bem o dia com mensagens que sejam motivadoras, inspiradoras e relevantes para suas necessidades.",
          },
          {
            kind: "subheading",
            text: "Programação sugerida",
          },
          {
            kind: "list",
            items: [
              "Música e oração de abertura.",
              "Pensamento espiritual.",
              "Converse sobre qualquer necessidade ou pergunta que os consultores tenham.",
              "Avisos específicos da sessão.",
              "Oração de encerramento.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "sunday-school",
    title: "Vem, e Segue-Me — Escola Dominical",
    pages: [74],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Durante a aula",
          },
          {
            kind: "paragraph",
            text: "Um consultor ficará encarregado de **conduzir a aula/debate** baseado no bloco de escrituras da semana do “Vem, e Segue-Me”. O modelo é o mesmo usado nas alas para a escola dominical e será feito em companhias.",
          },
          {
            kind: "list",
            items: [
              "Incentive os jovens a participarem ativamente para que a experiência seja mais um debate do que uma palestra.",
              "Ajude os jovens a compreenderem que o estudo diário das escrituras nos aproxima de Jesus Cristo e nos dá poder para resistir à tentação, evitar o engano e permanecer no caminho do convênio.",
              "A leitura das escrituras convida o Espírito a estar conosco, ajudando-nos a receber revelação, obter um testemunho e receber consolo.",
            ],
          },
          {
            kind: "subheading",
            text: "Preparação",
          },
          {
            kind: "list",
            items: [
              "Use o manual do Vem, e Segue-Me para ponderar os recursos que vai usar.",
              "Lembre-se de que as atividades propostas no manual jamais substituirão a leitura integral do bloco de escrituras e a sua busca pessoal por inspiração.",
              "Use perguntas inspiradas para ajudar os jovens a identificar, ponderar e aplicar as doutrinas.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "study-day3",
    title: "Estudo do Vem, e Segue-Me — 3º dia",
    pages: [91, 92],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "list",
            items: [
              "Aula: 11h35–11h45",
              "Tempo de estudo individual: 11h45–12h10",
              "Hora de compartilhar: 12h10–12h25",
            ],
          },
          {
            kind: "paragraph",
            text: "Todos os dias, no início do estudo do evangelho, lembre aos jovens das metas da companhia, verifique o progresso delas e continue as incentivando.",
          },
          {
            kind: "subheading",
            text: "Aula (10 minutos)",
          },
          {
            kind: "paragraph",
            text: "Planeje uma aula baseada no bloco de escrituras do Estudo do Vem, e Segue-Me da semana. Planeje com antecedência o que abordará a cada Estudo do Vem, e Segue-Me, assim como selecione escrituras e materiais complementares como sugestão para o tempo do estudo pessoal dos jovens, a cada dia.",
          },
          {
            kind: "subheading",
            text: "Tempo de estudo individual (25 minutos)",
          },
          {
            kind: "list",
            items: [
              "Aproveite esse momento para estudar as escrituras e ser um exemplo para seus jovens.",
              "Esteja atento para ajudar os jovens que não conhecem as escrituras.",
              "Tenha sugestões de escrituras, discursos e outros recursos para sugerir aos jovens que tiverem dificuldade em saber o que estudar durante esse período.",
              "Incentive os jovens a verificarem notas de rodapé e outros recursos da biblioteca do evangelho.",
            ],
          },
          {
            kind: "subheading",
            text: "Hora de compartilhar (15 minutos)",
          },
          {
            kind: "list",
            items: [
              "Prepare-se com perguntas e esteja pronto para conduzir um debate sobre o que os jovens estudaram, incentivando a participação do maior número de pessoas.",
              "Reserve tempo para encerrar com seu testemunho e uma oração.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "study-day4",
    title: "Estudo do Vem, e Segue-Me — 4º dia",
    pages: [98],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Nesse dia, o tempo do Estudo do “Vem, e Segue-Me” é reduzido e deve ser distribuído da seguinte forma:",
          },
          {
            kind: "list",
            items: [
              "Aula: 9h25–9h30",
              "Tempo de estudo individual: 9h30–9h50",
              "Hora de compartilhar: 9h50–10h",
            ],
          },
          {
            kind: "paragraph",
            text: "Lembre-se de que ser flexível ao ensinar permite que você siga o Espírito e ensine de forma eficaz. Todos os dias, no início do estudo do Vem, e Segue-Me, lembre aos jovens das metas da companhia, verifique o progresso delas e continue as incentivando.",
          },
        ],
      },
    },
  },
  {
    id: "share-gospel",
    title: "Atividade Compartilhar o Evangelho",
    pages: [75, 76],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Sua companhia será designada a reunir-se em algum lugar onde os jovens, junto com mais uma ou duas companhias, terão a oportunidade de estudar, preparar e ensinar uma breve lição tirada do manual Pregar Meu Evangelho e aprender técnicas para compartilhar o Evangelho online. Fique com seus jovens e ajude-os a se concentrarem na atividade.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Você é responsável por essa atividade. Reúna as companhias designadas para você, para que os jovens possam se ensinar. Eles se dividirão em duplas para estudar e preparar uma lição que será posteriormente ensinada para uma outra dupla. Certifique-se de que cópias de Pregar Meu Evangelho estarão disponíveis para uso dos participantes ou que eles tenham acesso a versão digital na Biblioteca do Evangelho.",
          },
          {
            kind: "paragraph",
            text: "Os participantes vão preparar uma aula do capítulo três. Especificamente, eles vão ensinar a Lição 1: “A mensagem da Restauração do evangelho de Jesus Cristo”. Designe também um coordenador assistente responsável em cada sala.",
          },
          {
            kind: "subheading",
            text: "Introdução (10 minutos)",
          },
          {
            kind: "paragraph",
            text: "Você terá que **apresentar a atividade durante os primeiros dez minutos**. Você deve contar uma experiência de compartilhar o evangelho com alguém, testificar sobre ensinar pelo Espírito e sobre a importância de preparar-se agora para compartilhar o evangelho. Após essa introdução de dez minutos, os jovens formarão duplas de companheiros. Cada dupla usará os 15 minutos seguintes para preparar uma lição de 10 minutos, que será ensinada a outra dupla.",
          },
          {
            kind: "subheading",
            text: "Cronograma",
          },
          {
            kind: "list",
            items: [
              "Apresentação do coordenador assistente — 10 minutos",
              "As duplas de jovens preparam uma aula de 10 minutos — 20 minutos",
              "Uma dupla nº 1 ensina uma dupla nº 2 — 10 minutos",
              "Uma dupla nº 2 ensina uma dupla nº 1 — 10 minutos",
              "Debate e aprendizado de formas de compartilhar o Evangelho online — 10 minutos",
            ],
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Após o almoço os coordenadores assistentes conduzirão os jovens nessa atividade. Os participantes terão a oportunidade de estudar, preparar e ensinar uma aula tirada do Pregar Meu Evangelho. Sua presença e seu apoio serão apreciados, embora vocês não tenham nenhuma designação formal.",
          },
        ],
      },
    },
  },
  {
    id: "youth-strength",
    title: "Atividade Força dos Jovens",
    pages: [76, 77, 78, 79, 80],
    overview: [
      {
        kind: "paragraph",
        text: "Essa atividade é baseada em Força dos Jovens: Um Guia para Fazer Escolhas. Nessa atividade a sua companhia estará com mais uma ou duas companhias no mesmo espaço. É conduzida por um Coordenador Assistente.",
      },
    ],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Propósito",
          },
          {
            kind: "paragraph",
            text: "Ajude os participantes a se empolgarem com o livreto _Força dos Jovens: Um Guia para Fazer Escolhas_, ajude-os a entender a inspiração por trás dele e os propósitos desse recurso atualizado, e ofereça-lhes uma experiência com esse livreto que **edifique sua fé em Jesus Cristo**.",
          },
          {
            kind: "subheading",
            text: "Cronograma",
          },
          {
            kind: "list",
            items: [
              "3 minutos — Introdução",
              "7 minutos — Familiarizar-se com o guia Força dos Jovens",
              "5 minutos — Instrução sobre a atividade",
              "15 minutos — Preparação das atividades das esquetes",
              "25 minutos — Apresentação e debate",
              "5 minutos — Conclusão",
            ],
          },
          {
            kind: "subheading",
            text: "Preparação das esquetes teatrais (15 minutos)",
          },
          {
            kind: "paragraph",
            text: "Os consultores irão organizar os jovens para que eles produzam uma esquete teatral de no máximo 5 minutos junto com os jovens da companhia. Os jovens irão debater entre eles e escolher algum princípio/tópico do guia Força dos Jovens para a produção da esquete. Vocês devem ler juntos as seções relacionadas ao tema escolhido. O ideal é que todos os jovens participem ou contribuam de alguma forma com a produção da esquete.",
          },
          {
            kind: "paragraph",
            text: "Não é esperado ensaios anteriores ou grande complexidade. Após os jovens decidirem qual situação pretendem encenar e após um breve ensaio informal dentro do tempo designado na atividade, a improvisação será a chave para o sucesso.",
          },
          {
            kind: "paragraph",
            text: "Os consultores devem estar com os jovens enquanto eles preparam as esquetes para garantir que o que for encenado esteja de acordo com os princípios do guia e ajudando a sugerir temas para que, se possível, as companhias apresentem temas diversos.",
          },
          {
            kind: "subheading",
            text: "Apresentações e debate (25 minutos)",
          },
          {
            kind: "paragraph",
            text: "Ao fim de todas as apresentações, um dos coordenadores assistentes liderará um debate, recapitulando cada uma das apresentações e discutindo o que os jovens puderam aprender com as esquetes encenadas.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Você deverá previamente separar os locais onde duas a três companhias se reunirão. Seu papel também será de orientar os consultores em como desempenharem seu papel nessa atividade e como orientar e agir como um facilitador para os jovens.",
          },
          {
            kind: "paragraph",
            text: "No dia da atividade você ficará em algum dos locais e conduzirá a parte inicial e o debate sobre as esquetes apresentadas pelos jovens e as escolhas feitas pelos personagens à luz dos princípios do Força dos Jovens.",
          },
          {
            kind: "subheading",
            text: "Introdução (3 min)",
          },
          {
            kind: "paragraph",
            text: "Os coordenadores assistentes conduzem a atividade apresentando o folheto Força dos Jovens como um guia de princípios para fazer escolhas. Leia a mensagem da Primeira Presidência. Explique com suas palavras o conteúdo da sessão “Fazer escolhas inspiradas” e leia alguns trechos dessa sessão se achar necessário.",
          },
          {
            kind: "subheading",
            text: "Familiarizar-se com o Guia Força dos Jovens (7 minutos)",
          },
          {
            kind: "paragraph",
            text: "Permita que os jovens se familiarizem com o livreto Força dos Jovens: Um Guia para Fazer Escolhas. Deixe-os folhear e ler um pouco do guia em silêncio. A seguir, faça algumas perguntas, como: quais são seus pensamentos/suas impressões sobre o guia? Quais temas lhe chamaram a atenção?",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Um coordenador assistente designado será responsável por essa atividade. Você pode participar, caso deseje.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Os jovens irão estudar o guia Força dos Jovens e prepararão esquetes teatrais. Sua presença e seu apoio serão apreciados, embora vocês não tenham nenhuma designação formal.",
          },
        ],
      },
    },
  },
  {
    id: "evening-devotional",
    title: "Devocional com o Setenta/Presidente de Estaca",
    pages: [81, 82],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Chegue no horário, sente-se com seus jovens, **preste atenção e faça anotações**. Incentive seus jovens a fazerem o mesmo. Esse devocional será dado ou pelo Setenta de Área ou pelo Presidente de Estaca ou pelo casal diretor da sessão.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Assegure-se de que a organização esteja completa. Dirija a abertura do devocional. Sente-se ao púlpito com o casal diretor de sessão.",
          },
          {
            kind: "subheading",
            text: "Agenda do Devocional Noturno",
          },
          {
            kind: "list",
            items: [
              "Pianista e regente.",
              "Abertura: boas-vindas; peça aos participantes que peguem suas escrituras, seus manuais e suas canetas; hino de abertura; oração de abertura.",
              "Passe o tempo para aquele que irá dar o devocional.",
              "Encerramento: oração de encerramento.",
            ],
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "O devocional deve durar **50 minutos**. A Presidência da Área Brasil enviará o material, normalmente um vídeo em que eles transmitem ensinamentos e fazem perguntas. Pausa-se o vídeo a cada pergunta e o Setenta conduz um debate com os jovens. Caso o Setenta não esteja disponível, o presidente da estaca que preside a sessão conduzirá esse devocional. Na falta dele, vocês devem estar prontos para assumir. Cheguem cedo. Lembrem-se de que a programação de cada dia é planejada, sendo essencial seguir os horários programados. **Por favor, respeitem o tempo e terminem no horário.**",
          },
        ],
      },
    },
  },
  {
    id: "flags",
    title: "Preparação de faixas e grito de guerra",
    pages: [84, 85],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Sua companhia vai preparar uma **bandeira e um grito de guerra** para a competição.",
          },
          {
            kind: "subheading",
            text: "Regras para a bandeira",
          },
          {
            kind: "list",
            items: [
              "Você ou seu consultor adjunto receberá uma bandeira e materiais.",
              "A bandeira deve ser apropriada e refletir a essência do nome da companhia.",
              "**Somente os participantes podem desenhar ou escrever na bandeira**; os consultores não devem ajudar.",
              "A bandeira não deve conter o nome ou títulos da Deidade.",
            ],
          },
          {
            kind: "subheading",
            text: "Regras para o grito de guerra",
          },
          {
            kind: "list",
            items: [
              "O grito de guerra deve durar até um minuto.",
              "Lembre aos participantes de que esperam entusiasmo, criatividade, união do grupo e uma apresentação completa.",
              "Os consultores não podem participar dos gritos, mas podem incentivar e ajudar com ideias. O objetivo é que os jovens trabalhem em grupo e se tornem mais unidos.",
              "Não é permitido dar pulos ou jogar os participantes para o alto.",
              "Nenhum adereço pode ser utilizado com exceção da bandeira.",
              "Não use nomes da Deidade.",
              "Melodias e letras de música não podem ser utilizadas no grito de guerra.",
              "Palavrões, vulgaridade e linguagem ou atos degradantes de qualquer tipo não são permitidos.",
            ],
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Certifique-se de que seus consultores saibam onde pegar o material para as faixas. Lembre os consultores de que devem manter suas áreas limpas enquanto fazem suas faixas. Depois que todas as companhias terminarem de confeccionar suas faixas, ajude a verificar se o material foi recolhido e a área limpa.",
          },
          {
            kind: "paragraph",
            text: "Se você for o coordenador assistente responsável por essa atividade, certifique-se de que haverá suprimentos suficientes para cada companhia criar uma faixa. Saiba onde os suprimentos para as faixas serão distribuídos no dia e peça a todos os coordenadores assistentes que anunciem o local a seus consultores.",
          },
          {
            kind: "subheading",
            text: "Materiais para cada companhia",
          },
          {
            kind: "list",
            items: [
              "Um pedaço de tecido de aproximadamente 1 x 1,5 metros",
              "Pincéis",
              "Copos de plástico",
              "Tinta",
            ],
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Supervise e auxilie o coordenador assistente responsável pela manhã de jogos, certificando-se de que todas as companhias tenham os materiais e suprimentos necessários para as bandeiras. Esteja disponível para ajudar, se necessário.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Observem e ajudem onde for necessário. Se possível, vocês farão um rodízio com os coordenadores por todas as estações da manhã de jogos para assistirem os gritos de guerra.",
          },
        ],
      },
    },
  },
  {
    id: "games-morning",
    title: "Manhã de jogos e gritos de guerra",
    pages: [85, 86, 87, 88, 89, 90, 91],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Esteja preparado para ensinar todos os jogos durante esse período. Você pode ensinar um jogo convidando alguns participantes para demonstrar como ele é jogado e, em seguida, respondendo a qualquer pergunta que tiverem. Ajude os jovens da companhia a se unirem, sentirem o Espírito enquanto se divertem e a se sentirem à vontade para interagir com outras pessoas.",
          },
          {
            kind: "list",
            items: [
              "Estimule um ambiente de incentivo e trabalho em equipe. A manhã de jogos é sobre **união entre os jovens da companhia, não sobre competição**.",
              "Os participantes devem vestir a **camiseta de participante**. Incentive-os a levar uma garrafa de água cheia.",
              "Ao chegar ao local onde os jogos serão realizados, **apresente-se ao coordenador assistente responsável**. Ele vai lhe dizer qual coordenador assistente vai acompanhar você ao longo da manhã e vai direcioná-lo para seu local designado.",
              "Seu grupo permanecerá com o coordenador assistente durante toda a manhã enquanto eles se revezam entre os diferentes jogos. Mantenha sua companhia unida, ativa e empolgada nos intervalos em que o coordenador assistente estiver preparando o próximo jogo.",
              "Ao ir embora da manhã de jogos, certifique-se de que os participantes **recolheram todos os seus pertences**.",
            ],
          },
          {
            kind: "note",
            text: "Caso alguns dos seus jovens sejam sensíveis a barulho, gritos, pessoas correndo ao redor ou outras questões semelhantes, você pode prepará-los com antecedência para o ambiente e o clima da manhã de jogos. Planeje uma maneira de participar que amplie a zona de conforto deles, mas que permita que eles se sintam seguros. Caso alguns jovens tenham alguma deficiência física, planeje com antecedência de que maneira eles podem participar, consultando o responsável de inclusão da sessão.",
          },
          {
            kind: "subheading",
            text: "Jogos",
          },
          {
            kind: "list",
            items: [
              "Árvore, tronco e ponte",
              "Sons de animais",
              "Dentro e fora",
              "Uma casa de ordem (jogo alternativo)",
            ],
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Todos os coordenadores assistentes devem ler e se familiarizar com as instruções, a logística e as tarefas relacionadas a essa atividade. Ajude os jovens da companhia a se unirem. Ajude-os a sentir o Espírito enquanto se divertem. Ajude-os a sair da zona de conforto.",
          },
          {
            kind: "subheading",
            text: "Preparação",
          },
          {
            kind: "list",
            items: [
              "Certifique-se de que todos os consultores conheçam os jogos o bastante para ensiná-los aos jovens.",
              "Verifique o campo ou a área da manhã de jogos e planeje os locais que serão designados para os coordenadores assistentes. Defina também um local para a distribuição de água.",
              "Você pode elaborar um mapa para que os coordenadores assistentes e consultores saibam onde ficam os locais dos jogos, o local de distribuição de água e os banheiros.",
              "Divida a sessão em grupos com a ajuda de uma lista de companhias e de locais que serão usados para os jogos. Cada estação deve ter de três a cinco companhias de tamanho parecido e, se possível, da mesma faixa etária.",
              "Fale com os coordenadores para garantir que a água seja disponibilizada e confirme onde ela será entregue.",
              "Trabalhe com seu coordenador para providenciar um local alternativo para a manhã de jogos em caso de chuva ou calor extremo.",
            ],
          },
          {
            kind: "subheading",
            text: "Instruções para a manhã de jogos",
          },
          {
            kind: "list",
            items: [
              "Chegue pelo menos meia hora mais cedo para ajudar a organizar (se aplicável).",
              "Esteja a par do que foi definido para os gritos de guerra e a água.",
              "Cumprimente as companhias e as encaminhe para as suas respectivas estações da manhã de jogos.",
              "Demonstre empolgação e energia e incentive o trabalho em equipe, sempre mantendo o controle.",
              "Prepare sistema de som ou microfones (se aplicável) e a ficha dos locais da manhã de jogos.",
            ],
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Supervise e auxilie o coordenador assistente responsável pela manhã de jogos, certificando-se de que todas as companhias tenham os materiais e suprimentos necessários. Esteja disponível para ajudar, se necessário.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "Observem e ajudem onde for necessário. Se possível, vocês farão um rodízio com os coordenadores por todas as estações da manhã de jogos para assistirem os gritos de guerra.",
          },
        ],
      },
    },
  },
  {
    id: "education-devotional",
    title: "Serão Vespertino do Casal Diretor — Educação e Autossuficiência",
    pages: [93, 94],
    sections: {
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "subheading",
            text: "Propósito",
          },
          {
            kind: "paragraph",
            text: "O objetivo desse devocional é **esclarecer aos jovens a importância do estudo** e como buscar obter conhecimento faz parte do nosso propósito na terra e é um mandamento de Deus. O casal deve incluir em sua apresentação materiais fornecidos pelo gerente de autossuficiência.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "subheading",
            text: "Preparação",
          },
          {
            kind: "paragraph",
            text: "Se você foi designado para essa atividade, **verifique com antecedência se o material foi enviado** pelo gerente de autossuficiência. Confira com o casal diretor os recursos necessários para esse devocional. Chegue cedo e revise todos os materiais e o ambiente.",
          },
        ],
      },
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Chegue cedo e sente com sua companhia. Mantenha os jovens reverentes.",
          },
        ],
      },
    },
  },
  {
    id: "family-search",
    title: "Atividade destinada ao Family Search",
    pages: [94],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Garantam que seus jovens estejam **no local designado** para esta atividade, ajudando-os a manter a reverência.",
          },
        ],
      },
    },
  },
  {
    id: "fsy-human",
    title: "FSY Humano",
    pages: [94],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Os consultores seguirão as instruções dos coordenadores assistentes para que a atividade ocorra de modo **rápido e seguro**. Ajude seus jovens a colaborarem enquanto são organizados para a **foto tradicional** com as letras FSY preenchidas pelos participantes da sessão em uma área aberta.",
          },
        ],
      },
    },
  },
  {
    id: "dance-guidelines",
    title: "Orientações para o baile, tomar banho e se arrumar",
    pages: [94, 95],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Normas do baile",
          },
          {
            kind: "paragraph",
            text: "Os bailes das conferências FSY proporcionam uma **experiência social sadia** que permite a presença do Espírito. Os jovens são incentivados a aprender novas danças.",
          },
          {
            kind: "paragraph",
            text: "Em algum momento após o FSY Humano e o jantar, o consultor explica para seu grupo de jovens, brevemente, sobre **não haver danças de casais** e não fazer passinhos ou movimentos corporais de caráter sensual ou sexualizado, e os jovens em seguida vão se preparar para o baile. Não há necessidade de que isso seja feito de forma formal como uma atividade em um lugar específico; o consultor pode explicar essas normas enquanto se dirigem ao dormitório para se prepararem para o baile.",
          },
        ],
      },
    },
  },
  {
    id: "dance",
    title: "Baile e lanche",
    pages: [95, 96],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Quando chegar ao local do baile com sua companhia, decida onde vocês irão se reunir após o baile para evitar confusão e permitir que os grupos sejam dispensados de maneira organizada e adequada.",
          },
          {
            kind: "list",
            items: [
              "Todos os consultores devem ajudar a manter as normas do baile. Anime os jovens e aproveite para conhecê-los. Incentive os participantes a dançar, mas não os obrigue.",
              "Os consultores devem permanecer como apoio e não participar das coreografias, a menos que seja a dança dos consultores.",
              "Em nenhum momento proíba os jovens de ir ao banheiro e pegar água.",
            ],
          },
          {
            kind: "note",
            text: "Caso alguns jovens sejam sensíveis à música alta, você pode prepará-los com antecedência para o ambiente e o clima do baile. Planeje uma maneira de participar que amplie a zona de conforto deles, mas que permita que eles se sintam seguros. Caso alguns jovens tenham alguma deficiência física, planeje com antecedência de que maneira eles podem participar.",
          },
          {
            kind: "subheading",
            text: "Tarefa do baile",
          },
          {
            kind: "paragraph",
            text: "Se você for designado para a tarefa do baile, terá que cumprir um turno de 45 minutos e depois será substituído por outro consultor. Fale com o coordenador assistente responsável antes do início de seu turno. Sua tarefa específica pode incluir supervisionar os jovens, a mesa de água, áreas de trabalho ou realizar outra tarefa, como supervisionar algum jovem que esteja em um ambiente alternativo por conta de alguma sensibilidade. Não abandone sua tarefa até que outro consultor o substitua.",
          },
          {
            kind: "subheading",
            text: "Supervisionar os jovens",
          },
          {
            kind: "paragraph",
            text: "Vigie a pista de dança para ajudar a manter o Espírito, ajudando a cumprir todos os padrões de dança. Gentilmente peça aos que não estejam mantendo o padrão que o façam. Faça o possível para minimizar desordens. Relate qualquer problema ao coordenador assistente responsável. Havendo situações delicadas ou se tiver dúvidas, aconselhe-se ou consulte outro membro do staff sobre como proceder, buscando não constranger os jovens.",
          },
          {
            kind: "subheading",
            text: "Áreas de trabalho",
          },
          {
            kind: "paragraph",
            text: "O coordenador assistente pode designar a você uma área de trabalho enquanto você estiver de serviço, como sanitários, entradas e saídas, cantos, corredores, fornecimento de água etc. **Desestimule os jovens de se reunirem próximos a essas áreas.** Incentive todos a dançar.",
          },
          {
            kind: "paragraph",
            text: "**Nunca deixe as entradas sem supervisão.** Não permita que os jovens saiam do baile sem que estejam acompanhados por um consultor.",
          },
          {
            kind: "paragraph",
            text: "A sessão pode designar consultores para formar um **cordão de isolamento imaginário** ao posicionar membros do staff, inclusive da logística, em locais estratégicos para impedir que os jovens vagueiem por locais não autorizados.",
          },
          {
            kind: "subheading",
            text: "Lanche",
          },
          {
            kind: "paragraph",
            text: "Nos 30 minutos finais do baile, o lanche será disponibilizado para os jovens dentro do local do baile ou ao redor. Garanta que seus jovens desfrutem do lanche nesse período, pois assim que acabar o baile, eles devem ir direto para os quartos.",
          },
        ],
      },
    },
  },
  {
    id: "variety-show-rehearsal",
    title: "Ensaio do Show de Variedades",
    pages: [93],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Caso seja designado para ajudar, esteja disponível para auxiliar no que for necessário.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Caso você seja o coordenador assistente responsável pelo Show de Variedades, esteja no local do ensaio com antecedência e aguarde os consultores que vão te ajudar. As audições devem ser realizadas antes do início do FSY por meio do envio de vídeos. Concentre o recebimento de todos os materiais por um único canal para evitar o extravio. O ensaio para o Show de Variedades é utilizado para organização da ordem de apresentações com os jovens.",
          },
          {
            kind: "subheading",
            text: "Antes do ensaio",
          },
          {
            kind: "list",
            items: [
              "Certifique-se de ter um piano/teclado (se aplicável) e uma maneira de cronometrar as apresentações.",
              "Escolha um membro da equipe para analisar a letra de todas as músicas para assegurar que sejam adequadas mesmo que a letra tenha sido alterada ou removida.",
              "Escolha um membro da equipe para cronometrar o tempo. Cronometre cada apresentação e registre sua duração para saber quantas apresentações poderão ser incluídas (normalmente cerca de 15).",
              "Crie um ambiente **descontraído, respeitoso e acolhedor**. Faça o melhor que puder para ajudar os jovens a se sentirem à vontade, explicando que vaias e bullying não são aceitáveis.",
              "Sorria e aplauda após cada apresentação e agradeça aos jovens por participarem.",
              "Reúna-se com seus consultores e com a equipe de palco para designar tarefas e certifique-se de que você esteja pronto para o ensaio final.",
              "Diga à equipe de palco para ir para o início da fila do almoço e comer rapidamente. Não passe na frente de ninguém que esteja participando de outros programas.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "variety-show",
    title: "Show de variedades",
    pages: [98],
    overview: [
      {
        kind: "paragraph",
        text: "Apoie de forma positiva e animada os jovens que participarão do show de variedades.",
      },
    ],
    sections: {
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Compareça ao show de variedades a menos que haja circunstâncias que o impossibilitem de comparecer. Familiarize-se com as responsabilidades do membro da equipe responsável e esteja disponível para ajudar e responder a perguntas conforme necessário.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor",
        blocks: [
          {
            kind: "paragraph",
            text: "Compareçam ao show de variedades para apoiar os jovens.",
          },
        ],
      },
    },
  },
  {
    id: "family-devotional",
    title:
      "Devocional vespertino do Casal Diretor — A Família: Proclamação ao Mundo",
    pages: [99, 100],
    overview: [
      {
        kind: "paragraph",
        text: "Esse devocional será realizado duas vezes — primeiro para os rapazes e, depois, para as moças.",
      },
    ],
    sections: {
      COORDINATOR: {
        heading: "Coordenador (Rapaz/Moça)",
        blocks: [
          {
            kind: "subheading",
            text: "Programação do Devocional Vespertino com o Casal Diretor da Sessão",
          },
          {
            kind: "list",
            items: [
              "Pianista (se aplicável) e regente.",
              "Abertura: boas-vindas; hino de abertura; oração de abertura.",
              "Passe o tempo para o casal diretor da sessão compartilhar sua mensagem.",
              "Cantem o medley do FSY.",
              "Oração de encerramento.",
            ],
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor",
        blocks: [
          {
            kind: "paragraph",
            text: "O casal diretor deve deixar uma mensagem **alinhada com o tema da atividade dos rapazes e moças**. Ao final da mensagem reserve alguns minutos para que os jovens **escrevam seu testemunho**. Ao final, os jovens devem ensaiar brevemente o medley do FSY.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenador Assistente",
        blocks: [
          {
            kind: "paragraph",
            text: "Os coordenadores assistentes conduzem o medley do FSY durante os devocionais vespertinos dos rapazes e das moças. O medley é apresentado em conjunto no final do devocional noturno.",
          },
        ],
      },
    },
  },
  {
    id: "family-proclamation",
    title: "A Família: Proclamação ao Mundo",
    pages: [101, 102, 103, 104],
    overview: [
      {
        kind: "paragraph",
        text: "O propósito dessa atividade é familiarizar os jovens com os princípios e doutrinas contidos em “A Família: Proclamação ao Mundo”. O seu papel como líder é incentivá-los a estudar e refletir sobre sua identidade como filhos de Deus, seu potencial eterno, recebendo um testemunho de que a aplicação dos preceitos contidos nessa declaração propicia um caminho seguro e de maior sucesso familiar.",
      },
    ],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Seu papel é orientar os jovens enquanto eles fazem a atividade do manual do participante. Promova um debate sobre A Família: Proclamação ao Mundo. Estude previamente os materiais do manual do participante e prepare-se com perguntas adicionais para promover uma discussão sobre os tópicos da Proclamação.",
          },
          {
            kind: "paragraph",
            text: "Seja sensível ao fato de que as circunstâncias familiares e pessoais dos jovens podem não estar totalmente alinhadas aos princípios apresentados no documento. Ajude os jovens a entender por que o Senhor revelou essas verdades e como o esforço em aplicar esses ensinamentos em suas vidas pode abençoá-los e tornar o mundo um lugar melhor.",
          },
          {
            kind: "subheading",
            text: "Preparação",
          },
          {
            kind: "list",
            items: [
              "Conhecer e entender os objetivos da atividade dos rapazes e das moças.",
              "Ler toda a atividade no manual do participante e entender todos os tópicos para que você possa conduzir um debate profundo de modo eficaz.",
              "Em espírito de oração, ler e estudar os materiais de referência, se possível.",
            ],
          },
          {
            kind: "subheading",
            text: "Formato da atividade",
          },
          {
            kind: "list",
            items: [
              "Música, oração e introdução do coordenador assistente à atividade (10 minutos).",
              "Prosseguir para os grupos de debate do consultor (5 minutos).",
              "Debate com o consultor (25 minutos): convide os grupos para compartilharem o que estudaram. Você pode pedir a cada trio ou dupla que escolha um tópico, leia o material e ensine o que aprendeu aos outros jovens.",
              "Aplicação individual (10 minutos): peça aos jovens que usem esse momento para ponderar, orar e terminar a parte final da atividade respondendo à parte “Aplicação individual”.",
              "Encerramento (10 minutos): os jovens retornam à companhia. Se o tempo permitir, o coordenador assistente faz perguntas aos jovens.",
            ],
          },
          {
            kind: "note",
            text: "As moças vão participar do primeiro rodízio da atividade enquanto os rapazes participam do devocional vespertino. Depois, os rapazes trocam com as moças e participam dessa atividade enquanto elas se reúnem com o casal diretor da sessão para o devocional vespertino.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "list",
            items: [
              "Você conduzirá a abertura da atividade.",
              "Conheça e entenda os objetivos da atividade dos rapazes e das moças.",
              "Leia a atividade dos rapazes e das moças no manual do participante.",
              "Leia as instruções da atividade para os coordenadores assistentes e consultores.",
              "Esteja disponível para responder perguntas e ajudar a solucionar problemas que surgirem.",
              "Junte-se a um grupo de debate e observe a atividade.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "musical-rehearsal",
    title: "Ensaios do Programa Musical",
    pages: [74, 75, 104],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Almoço e ensaio",
          },
          {
            kind: "paragraph",
            text: "Incentive seus jovens a participarem do programa musical. Os jovens que estiverem participando do programa musical devem **almoçar rapidamente**, por isso têm prioridade na fila e depois seguir para o ensaio do programa musical.",
          },
          {
            kind: "paragraph",
            text: "Caso seja designado para ajudar, **esteja disponível para auxiliar** no que for necessário.",
          },
        ],
      },
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Caso você seja o coordenador assistente responsável pelo Programa Musical, esteja no local do ensaio com antecedência e aguarde os consultores que vão te ajudar nas seletivas dos solistas, testemunhos e narradores para passar as devidas orientações.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Auxilie o membro da equipe responsável pelo programa musical. Esteja disponível para responder quaisquer perguntas e oferecer a ajuda solicitada.",
          },
        ],
      },
    },
  },
  {
    id: "musical-devotional",
    title: "Programa musical e devocional do Casal Diretor",
    pages: [104, 105],
    sections: {
      DIRECTOR: {
        heading: "Casal Diretor",
        blocks: [
          {
            kind: "paragraph",
            text: "Um programa musical de trinta minutos será apresentado antes do devocional da noite. O programa musical será uma vigorosa introdução para a noite. Tomem cuidado com a quantidade de mídia a ser utilizada na mensagem do devocional noturno, pois o programa musical possui muita mídia também. Os coordenadores vão dirigir o devocional noturno do casal diretor da sessão.",
          },
          {
            kind: "subheading",
            text: "A Expiação de Jesus Cristo",
          },
          {
            kind: "paragraph",
            text: "Após o programa musical, vocês apresentarão uma lição focada na **Expiação de Jesus Cristo**. Deixe alguns minutos livres após a aula para que os participantes possam fazer anotações no diário ou escrever testemunhos e encerrar cantando o medley.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "list",
            items: [
              "Esteja no auditório 30 minutos antes do programa musical e do devocional da noite para revisar com a logística os equipamentos audiovisuais.",
              "Repasse as seguintes questões com o casal diretor da sessão: a ordem da programação (programa musical, devocional noturno, redação de testemunhos, medley do FSY); o período de tempo em que será dada a mensagem do casal diretor da sessão; o uso de música gravada ou piano durante a escrita de testemunhos e dispensar jovens para locais de reunião de testemunhos.",
              "Dirija essa reunião. Sente-se no palco com o casal diretor da sessão durante o devocional noturno.",
            ],
          },
          {
            kind: "subheading",
            text: "Programação do Devocional Noturno",
          },
          {
            kind: "list",
            items: [
              "Pianista e poslúdio musical.",
              "Abertura: boas-vindas; oração de abertura.",
              "Anuncie os eventos da noite inteira para que você não precise dar mais avisos até a hora de dispensar os jovens para a reunião de testemunhos.",
              "Inicie o programa musical.",
              "Após a oração de encerramento, libere as companhias para irem à reunião de testemunhos.",
              "Dispense os jovens por companhias, convidando os participantes a permanecerem reverentes e em silêncio enquanto caminham para as salas ou áreas de testemunho.",
            ],
          },
        ],
      },
    },
  },
  {
    id: "testimonies",
    title: "Reunião de testemunho",
    pages: [106],
    sections: {
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Como dirigir a reunião",
          },
          {
            kind: "paragraph",
            text: "Se você for designado para dirigir uma reunião de testemunho, **escolha um hino** para ser cantado e peça a dois participantes que ofereçam as orações de abertura e encerramento. Reserve as **duas primeiras fileiras de cadeiras** (caso estejam disponíveis) para aqueles que vão prestar testemunho. Inicie dando as boas-vindas a todos os participantes, depois cantem o hino e façam a oração.",
          },
          {
            kind: "subheading",
            text: "Orientações aos participantes",
          },
          {
            kind: "paragraph",
            text: "Oriente-os sobre o que é um testemunho e o que é adequado ou não compartilhar. Revise os princípios contidos no manual do participante sobre o assunto. Convide todos que desejarem prestar testemunho a fazê-lo, mas lembre-os do horário em que a reunião terminará, e os que não conseguirem prestar testemunho podem compartilhá-lo com seu grupo do consultor no refletir e analisar, se desejarem. **Termine a reunião de testemunho no horário.** Peça aos participantes que permaneçam reverentes se houver longos intervalos entre os testemunhos. Encerre com uma oração.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Caso vá participar da reunião de testemunho, dirija-se a uma delas. Não se mova de um grupo para o outro.",
          },
        ],
      },
      DIRECTOR: {
        heading: "Casal Diretor",
        blocks: [
          {
            kind: "paragraph",
            text: "Assistam a uma reunião de testemunho. Selecione um grupo e fique com ele durante toda a reunião, não ande de sala em sala.",
          },
        ],
      },
    },
  },
  {
    id: "connect",
    title: "Atividade Conecte-se",
    pages: [107, 108],
    sections: {
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "subheading",
            text: "Atividade",
          },
          {
            kind: "paragraph",
            text: "Os jovens terão a oportunidade de aplicar o que aprenderam na atividade Compartilhar o Evangelho e **contar nas redes sociais** sobre como foi o programa FSY, algum princípio aprendido ou prestando seu testemunho, fazendo isso por meio das mídias sociais (TikTok, Instagram, Facebook ou outros meios). Os jovens devem ser incentivados a pensar em formas criativas de fazê-lo, porém um vídeo ou texto com um testemunho sincero também deve ser valorizado.",
          },
          {
            kind: "paragraph",
            text: "Para as sessões sem acesso à internet, uma sugestão é pedir que os jovens produzam o conteúdo (gravem o vídeo ou escrevam o texto) durante a atividade e publiquem ao chegar em casa. Incentivem-nos a marcar o Instagram da sessão e do **@fsy.brasil**.",
          },
          {
            kind: "subheading",
            text: "Encerramento",
          },
          {
            kind: "paragraph",
            text: "Ao final da atividade, os jovens são convidados a **desenhar um coração** na parte de trás de seu estandarte para representar uma vida tocada pela companhia. Ao adicionar o coração, eles também assinarão seu nome para servir como um lembrete de que a companhia está se unindo para se alistar no batalhão de jovens. Lembre-os de que, sempre que fazem alguma coisa para ajudar alguém nos dois lados do véu a se achegar a Cristo, estão ajudando na **coligação de Israel**.",
          },
          {
            kind: "paragraph",
            text: "Faça um breve debate sobre o que eles aprenderam sobre seu papel no Reino de Deus e na Coligação de Israel. Segure seu estandarte novamente, exibindo as assinaturas dos jovens, e lembre-os do significado de se unirem para coligar Israel e Compartilhar o Evangelho. Os consultores podem compartilhar breves testemunhos sobre seguir o convite do profeta de coligar Israel. Finalize com uma oração.",
          },
        ],
      },
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "paragraph",
            text: "Os consultores podem compartilhar breves testemunhos sobre seguir o convite do profeta de coligar Israel. Finalizem com uma oração.",
          },
        ],
      },
    },
  },
  {
    id: "slides",
    title: "Apresentação de slides",
    pages: [108],
    sections: {
      ASSISTANT_COORDINATOR: {
        heading: "Coordenadores Assistentes",
        blocks: [
          {
            kind: "paragraph",
            text: "Um coordenador deve auxiliar o coordenador assistente ou outro membro da equipe responsável pela apresentação de slides, conforme necessário, para garantir que ela esteja pronta para ser apresentada.",
          },
        ],
      },
      COORDINATOR: {
        heading: "Coordenadores",
        blocks: [
          {
            kind: "paragraph",
            text: "Um coordenador deve auxiliar o coordenador assistente ou outro membro da equipe responsável pela apresentação de slides, conforme necessário, para garantir que ela esteja pronta para ser apresentada.",
          },
        ],
      },
      CONSULTANTS: {
        heading: "Consultores",
        blocks: [
          {
            kind: "subheading",
            text: "Equipe de mídia",
          },
          {
            kind: "paragraph",
            text: "Algumas sessões podem ter uma **equipe de mídia** responsável por tirar as fotos. Garanta que esta equipe circule por todas as companhias.",
          },
        ],
      },
    },
  },
  {
    id: "take-home",
    title: "Devocional “O que vou levar para casa”",
    pages: [108, 109],
    sections: {
      DIRECTOR: {
        heading: "Casal Diretor da Sessão",
        blocks: [
          {
            kind: "paragraph",
            text: "O casal diretor da sessão é responsável por essa atividade.",
          },
          {
            kind: "subheading",
            text: "Orientações",
          },
          {
            kind: "list",
            items: [
              "Ajude os jovens a entender que o que será levado para casa são os princípios do evangelho que eles aprenderam e viveram durante a conferência FSY.",
              "Ajude-os a aplicar em sua vida o que aprenderam na conferência FSY, fortalecendo a si mesmos e a seus familiares, amigos, alas, estacas, escolas e comunidades.",
              "Ajude-os a voltar para casa com mais determinação para estabelecer e cumprir metas pessoais e se esforçar para se tornar mais semelhante ao Salvador.",
              "Ajude-os a estabelecer metas pessoais para viver o evangelho usando o “Convite para fazer e tornar-se” do FSY e concentrando-se no “Padrão de crescimento”.",
              "Convide os jovens para fazer as orações de abertura e encerramento.",
              "Tenha o vídeo das autoridades gerais, se disponível, pronto para ser exibido por um projetor.",
              "Prepare a música do medley do FSY para ser usada como música de encerramento.",
            ],
          },
          {
            kind: "subheading",
            text: "Programação da mensagem “O que vou levar para casa”",
          },
          {
            kind: "list",
            items: [
              "Música de abertura: Música tema do FSY — para ser tocada com vídeo, se possível (5 min).",
              "O casal diretor da sessão apresenta o vídeo “[Autoridade Geral] — O que Vou Levar para Casa” (3–5 min).",
              "Mensagem do casal diretor da sessão: O que vou levar para casa (30 min).",
              "Música de encerramento: medley do FSY.",
              "Oração de encerramento.",
            ],
          },
        ],
      },
    },
  },
];

const CONTENT_BY_ID = new Map(ENTRIES.map((entry) => [entry.id, entry]));

export const HANDBOOK_CONTENT = ENTRIES;

export const HANDBOOK_EVENT_RULES: HandbookEventRule[] = [
  {
    titles: [
      "Mensagem do Casal Diretor da Sessão",
      "Mensagem do Casal Diretor",
      "Mensagem do Casal Diretor de Sessão",
      "Mensagem do Casal Diretor da Sessão (Dia Zero)",
    ],
    contentId: "welcome-message",
  },
  {
    titles: [
      "Reuniões CA's e Consultores / Consultores e Adjuntos",
      "Reuniões CAs e Consultores / Consultores e Adjuntos",
      "Reuniões dos CA's e Consultores / Consultores e Adjuntos",
      "Reuniões dos CAs e Consultores / Consultores e Adjuntos",
      "Reunião dos CA's e Consultores / Consultores e Adjuntos",
      "Reunião dos CAs e Consultores / Consultores e Adjuntos",
      "Reuniões CA's e Consultores",
      "Reuniões CAs e Consultores",
      "Reuniões dos CA's e Consultores",
      "Reuniões dos CAs e Consultores",
      "Reuniões dos Consultores e Adjuntos",
      "Reunião dos Consultores e Adjuntos",
      "Reuniões Consultores e Adjuntos",
      "Reunião Consultores e Adjuntos",
      "Reunião de Consultores e Adjuntos",
      "Grupo de debate de coordenadores assistentes e consultores",
      "Grupo de debate de CAs e Consultores",
    ],
    contentId: "day-zero-meetings",
  },
  {
    // Shortened day-zero titles are only safe to resolve on 5 de fevereiro.
    titles: [
      "Reunião dos CA's e Consultores",
      "Reunião dos CAs e Consultores",
      "Reunião CA's e Consultores",
      "Reunião CAs e Consultores",
    ],
    dates: ["2027-02-05"],
    contentId: "day-zero-meetings",
  },
  {
    titles: [
      "Reunião Casal Diretor da Sessão e Coordenadores",
      "Reunião do Casal Diretor da Sessão e Coordenadores",
      "Reunião Casal Diretor e Coordenadores",
      "Reunião dupla de Coordenadores e Coordenadores Assistentes",
      "Reunião Coordenadores - CA's",
      "Reunião Coordenadores - CAs",
      "Reunião dos Coordenadores - CA's",
      "Reunião dos Coordenadores - CAs",
      "Reunião Coordenadores e CAs",
      "Reunião dos Coordenadores e CAs",
      "Reunião de Coordenadores e CAs",
      "Reunião de CAs e Coordenadores",
      "Reunião Coordenadores e Coordenadores Assistentes",
      "Reunião de Coordenadores e Coordenadores Assistentes",
      "Reunião dos Coordenadores e Coordenadores Assistentes",
      "Reunião de Coordenadores/Coordenadores Assistentes",
      "Reunião de Coordenadores / Coordenadores Assistentes",
      "Reunião de Oração dos Coordenadores - CA's",
      "Reunião de Oração dos Coordenadores - CAs",
      "Reunião de Oração do Coordenadores - CA's",
      "Reunião de Oração dos Coordenadores e CAs",
      "Reunião de Oração dos CAs",
      "Reunião de Oração",
    ],
    contentId: "leader-meeting",
  },
  {
    titles: [
      "Reunião Administrativa",
      "Reunião Administrativa da Equipe",
      "Reunião da Equipe",
      "Reunião de Equipe",
      "Reunião com a Equipe",
      "Reunião Geral da Equipe",
    ],
    contentId: "staff-meeting",
  },
  {
    titles: [
      "Preparação para o Check-in",
      "Preparação para o Checkin",
      "Preparação para o Check in",
      "Distribuição de materiais / Preparação para o Check-in",
      "Distribuição de materiais/Preparação para o Check-in",
      "Distribuição de Materiais / Preparação para o Check-in",
      "Preparação para o Check-in / Distribuição de Materiais",
      "Check-in & Almoço",
      "Check-in e Almoço",
      "Check-in / Almoço",
      "Check-in Almoço",
      "Check-in",
      "Check in",
    ],
    contentId: "check-in",
  },
  {
    titles: [
      'Atividade "Conheça seu Consultor"',
      "Atividade Conheça seu Consultor",
      "Atividade Conheça o seu Consultor",
      'Atividade "Conheça o seu Consultor"',
      "Conheça seu Consultor",
      "Conheça Seu Consultor",
      "Conheça o seu Consultor",
      "Conheça o Seu Consultor",
      "Conheça seu consultor(a)",
      "Conheça o seu consultor(a)",
      "Conheça seu(s) consultor(es)",
      "Conhecer o Consultor",
      "Conhecer seu Consultor",
      "Conheça seu Consultor - Atividade",
      "Conheça seu Consultor (Atividade)",
      "Conheça o seu Consultor - Atividade",
      "Conheça seu Consultor (Dia 1)",
      "Atividade Conheça seu Consultor (Dia 1)",
    ],
    contentId: "know-consultant",
  },
  {
    titles: [
      'Atividade "Conheça sua Companhia"',
      "Atividade Conheça sua Companhia",
      "Atividade Conheça a sua Companhia",
      'Atividade "Conheça a sua Companhia"',
      "Conheça sua Companhia",
      "Conheça a sua Companhia",
      "Conheça a Companhia",
      "Conheça sua companhia + Elaborar Metas",
      "Conheça sua Companhia + Elaborar Metas",
      "Conheça sua Companhia e Elaborar Metas",
      "Conheça sua Companhia - Atividade",
      "Conheça sua Companhia (Atividade)",
      "Conheça a sua Companhia - Atividade",
      "Conheça sua Companhia (Dia 1)",
      "Atividade Conheça sua Companhia (Dia 1)",
    ],
    contentId: "know-company",
  },
  {
    titles: [
      "Orientação",
      "Orientação da Sessão",
      "Orientação Geral",
      "Orientação FSY",
    ],
    contentId: "orientation",
  },
  {
    titles: [
      "Brincadeiras da Noite no Lar",
      "Brincadeiras da Noite no Lar e Debate de Avaliação",
      "Brincadeiras da Noite no Lar e debate de avaliação",
      "Jogos da Noite no Lar",
      "Brincadeiras Noite no Lar",
      "Noite no Lar - Brincadeiras",
      "Noite no Lar: Brincadeiras",
      "Atividade Brincadeiras da Noite no Lar",
    ],
    contentId: "home-evening-games",
  },
  {
    titles: [
      "Aula da Noite no Lar",
      "Lição da Noite no Lar",
      "Aula Noite no Lar",
      "Lição Noite no Lar",
      "Noite no Lar - Aula",
      "Noite no Lar: Aula",
    ],
    contentId: "home-evening-lesson",
  },
  {
    titles: [
      "Jantar",
      "Almoço",
      "Desjejum",
      "Desjejum da Equipe",
      "Desjejum da equipe",
      "Café da Manhã",
      "Café da manhã",
      "Refeição",
      "Refeições",
      "Almoço/ Arrumar as Malas",
      "Almoço / Arrumar as Malas",
      "Almoço/Arrumar as Malas",
      "Almoço e Arrumar as Malas",
      "Almoço / Arrumar Malas",
      "Almoço e Arrumar Malas",
      "Almoço / Trocar para Roupa de Domingo",
      "Almoço e Trocar para Roupa de Domingo",
    ],
    contentId: "meals",
  },
  {
    titles: [
      'Almoço/Ensaio do "Programa Musical"',
      "Almoço/Ensaio do Programa Musical",
      "Almoço / Ensaio do Programa Musical",
      "Almoço e Ensaio do Programa Musical",
      "Almoço com Ensaio do Programa Musical",
    ],
    contentId: "meal-musical",
  },
  {
    titles: [
      '"Refletir e Analisar"',
      "Refletir e Analisar",
      "Refletir & Analisar",
      "Atividade Refletir e Analisar",
      "Refletir e Revisar",
      "Refletir e Analisar - Noite",
      "Refletir e Analisar do Dia",
    ],
    contentId: "reflect",
  },
  {
    titles: [
      '"Refletir e Analisar em Companhia"',
      "Refletir e Analisar em Companhia",
      "Refletir & Analisar em Companhia",
      "Atividade Refletir e Analisar em Companhia",
      "Refletir e Revisar em Companhia",
      "Refletir e Analisar da Companhia",
      "Refletir e Analisar na Companhia",
      "Refletir e Analisar com a Companhia",
    ],
    contentId: "reflect-company",
  },
  {
    titles: [
      "Contagem / Higiene pessoal / Hora do Silêncio e Estudo pessoal",
      "Contagem / Higiene Pessoal / Hora do Silêncio e Estudo Pessoal",
      "Contagem / Higiene pessoal / Hora do Silêncio / Estudo pessoal",
      "Contagem / Higiene Pessoal / Hora do Silêncio / Estudo Pessoal",
      "Contagem / Higiene pessoal",
      "Contagem dos participantes / Hora do silêncio e estudo pessoal",
      "Contagem dos Participantes / Hora do Silêncio / Estudo Pessoal",
      "Contagem dos participantes / Hora do silêncio e preparação para o devocional e para dormir",
      "Contagem dos Participantes | Hora do Silêncio e Preparação para o Devocional e para Dormir",
      "Contagem dos participantes",
      "Contagem dos Participantes",
      "Higiene pessoal / Hora do Silêncio e Estudo pessoal",
      "Hora do Silêncio e Estudo Pessoal",
      "Hora do Silêncio / Estudo Pessoal",
      "Hora do Silêncio",
    ],
    contentId: "count-silence",
  },
  {
    titles: [
      "Apagar as luzes",
      "Apagar as Luzes",
      "Apagar Luzes",
      "Hora de Apagar as Luzes",
      "Luzes Apagadas",
    ],
    contentId: "lights-out",
  },
  {
    titles: [
      "Tempo Livre",
      "Tempo livre",
      "Tempo Livre dos Participantes",
      "Tempo livre dos participantes",
      "Atividade Tempo Livre",
    ],
    contentId: "free-time",
  },
  {
    titles: [
      '"Reunião Sacramental"',
      "Reunião Sacramental",
      "Reunião Sacramental da Sessão",
      "Reunião Sacramental (Domingo)",
      "Sacramental",
      "Reunião do Sacramento",
      "Reunião de Sacramento",
    ],
    contentId: "sacrament",
  },
  {
    titles: [
      "Devocional Matutino dos Participantes",
      'Devocional Matutino dos Participantes / Preparação "O que vou Levar para Casa"',
      "Devocional Matutino dos Participantes / Preparação O que vou Levar para Casa",
      "Devocional Matutino dos Participantes e Preparação O que vou Levar para Casa",
      "Devocional dos Participantes",
      "Devocional Matutino",
      "Devocional da Manhã dos Participantes",
      "Preparação O que vou Levar para Casa",
      "Preparação O Que Vou Levar para Casa",
      "Devocional Matutino + Preparação O que vou Levar para Casa",
    ],
    contentId: "morning-devotional",
  },
  {
    titles: [
      "Reunião dos CA's - Consultores",
      "Reunião do CA's - Consultores",
      "Reunião do CA's - Consultor",
      "Reunião dos CAs - Consultores",
      "Reunião do CAs - Consultores",
      "Reunião dos CAs - Consultor",
      // Ambiguous shortened title: on 5 de fevereiro the dated day-zero rule wins.
      "Reunião dos CA's e Consultores",
      "Reunião dos CAs e Consultores",
      "Reunião CA's e Consultores",
      "Reunião CAs e Consultores",
      "Reunião de Coordenadores Assistentes e Consultores",
      "Reunião de CAs e Consultores",
      "Reunião dos Consultores",
    ],
    contentId: "morning-meeting",
  },
  {
    titles: [
      '"Vem e Segue-me" (Escola Dominical)',
      "Vem e Segue-me (Escola Dominical)",
      "Vem, e Segue-Me (Escola Dominical)",
      "Vem, e Segue-Me — Escola Dominical",
      "Vem e Segue-me - Escola Dominical",
      "Vem, e Segue-Me - Escola Dominical",
      "Vem e Segue-me / Escola Dominical",
      "Escola Dominical",
      "Vem e Segue-me",
      "Vem, e Segue-Me",
    ],
    contentId: "sunday-school",
  },
  {
    titles: [
      'Estudo do "Vem e Segue-me"',
      "Estudo do “Vem e Segue-me”",
      "Estudo do Vem e Segue-me",
      "Estudo do Vem, e Segue-Me",
      "Estudo do Vem, e Segue-Me — 3º dia",
      "Estudo do Vem e Segue-me - 3º dia",
      "Estudo do Vem e Segue-me (3º dia)",
      "Estudo do Vem e Segue-me — Dia 3",
      "Estudo do Vem e Segue-me - Dia 3",
      "Estudo do Vem e Segue-me (Dia 3)",
      "Estudo do Vem e Segue-me / 3º dia",
    ],
    dates: ["2027-02-08"],
    contentId: "study-day3",
  },
  {
    titles: [
      'Estudo do "Vem e Segue-me"',
      "Estudo do “Vem e Segue-me”",
      "Estudo do Vem e Segue-me",
      "Estudo do Vem, e Segue-Me",
      "Estudo do Vem, e Segue-Me — 4º dia",
      "Estudo do Vem e Segue-me - 4º dia",
      "Estudo do Vem e Segue-me (4º dia)",
      "Estudo do Vem e Segue-me — Dia 4",
      "Estudo do Vem e Segue-me - Dia 4",
      "Estudo do Vem e Segue-me (Dia 4)",
      "Estudo do Vem e Segue-me / 4º dia",
    ],
    dates: ["2027-02-09"],
    contentId: "study-day4",
  },
  {
    titles: [
      'Atividade "Compartilhar o Evangelho"',
      "Atividade Compartilhar o Evangelho",
      "Atividade Compartilhar Evangelho",
      "Atividade de Compartilhar o Evangelho",
      "Compartilhar o Evangelho",
      "Compartilhar o Evangelho (Atividade)",
    ],
    contentId: "share-gospel",
  },
  {
    titles: [
      'Atividade "Força dos Jovens"',
      "Atividade Força dos Jovens",
      "Atividade do Força dos Jovens",
      "Força dos Jovens",
      "Força dos Jovens (Atividade)",
      "Atividade Força dos Jovens: Um Guia para Fazer Escolhas",
      "Guia Força dos Jovens",
    ],
    contentId: "youth-strength",
  },
  {
    titles: [
      "Devocional com o Setenta/Presidente de Estaca",
      "Devocional com o Setenta / Presidente de Estaca",
      "Devocional com Setenta/Presidente de Estaca",
      "Devocional com o Setenta",
      "Devocional com o Presidente de Estaca",
      "Devocional com o Setenta ou Presidente de Estaca",
      "Devocional do Setenta",
      "Devocional do Presidente de Estaca",
      "Devocional Noturno com o Setenta/Presidente de Estaca",
    ],
    contentId: "evening-devotional",
  },
  {
    titles: [
      "Preparação de faixas e gritos de guerra de torcidas",
      "Preparação de faixas e gritos de guerra",
      "Preparação de Faixas e Gritos de Guerra",
      "Preparação de faixas e grito de guerra",
      "Preparação de Faixas e Grito de Guerra",
      "Preparação de faixas e gritos de guerra de torcida",
      "Preparação de faixas e gritos de guerra das torcidas",
      "Confecção de faixas e gritos de guerra",
      "Confecção de Faixas e Gritos de Guerra",
      "Atividade de Preparação de Faixas e Gritos de Guerra",
      "Faixas e gritos de guerra",
    ],
    contentId: "flags",
  },
  {
    titles: [
      'Manhã de "Jogos e Gritos de Guerras de Torcidas"',
      "Manhã de Jogos e Gritos de Guerras de Torcidas",
      "Manhã de Jogos e Gritos de Guerra de Torcidas",
      "Manhã de Jogos e Grito de Guerra de Torcidas",
      "Manhã de jogos e grito de guerra de torcidas",
      "Manhã de Jogos e Gritos de Guerra",
      "Manhã de Jogos e Gritos de Guerras",
      "Manhã de Jogos",
      "Jogos e Gritos de Guerra",
      "Jogos e Gritos de Guerras de Torcidas",
      "Atividade Manhã de Jogos",
    ],
    contentId: "games-morning",
  },
  {
    titles: [
      'Serão Vespertino do Casal Diretor "Educação e Autossuficiência"',
      "Serão Vespertino do Casal Diretor - Educação e Autossuficiência",
      "Serão Vespertino do Casal Diretor — Educação e Autossuficiência",
      "Serão Vespertino do Casal Diretor: Educação e Autossuficiência",
      "Serão Vespertino do Casal Diretor (Educação e Autossuficiência)",
      "Serão Vespertino Educação e Autossuficiência",
      "Serão Vespertino de Educação e Autossuficiência",
      "Devocional Vespertino do Casal Diretor - Educação e Autossuficiência",
      "Devocional Vespertino Educação e Autossuficiência",
    ],
    contentId: "education-devotional",
  },
  {
    // Generic vespertine title is resolved by date instead of guessing.
    titles: ["Serão Vespertino do Casal Diretor", "Serão Vespertino"],
    dates: ["2027-02-08"],
    contentId: "education-devotional",
  },
  {
    titles: [
      'Atividade “História da Família - Family Search"',
      "Atividade História da Família - Family Search",
      "Atividade História da Família - FamilySearch",
      "Atividade História da Família / Family Search",
      "Atividade História da Família / FamilySearch",
      "História da Família - Family Search",
      "História da Família / Family Search",
      "História da Família",
      "Family Search",
      "FamilySearch",
      "Atividade Family Search",
      "Atividade FamilySearch",
      "Atividade de Family Search",
      "Atividade destinada ao Family Search",
      "Atividade destinada ao FamilySearch",
    ],
    contentId: "family-search",
  },
  {
    titles: [
      'Atividade "FSY Humano"',
      "Atividade FSY Humano",
      "Atividade do FSY Humano",
      "FSY Humano",
      "FSY Humano (Foto)",
      "Foto FSY Humano",
    ],
    contentId: "fsy-human",
  },
  {
    titles: [
      "Orientações para o baile, tomar banho e se arrumar para o baile",
      "Orientações para o Baile, Tomar Banho e se Arrumar para o Baile",
      "Orientações para o baile, tomar banho e se arrumar",
      "Orientações para o baile",
      "Orientações para o Baile",
      "Preparação para o baile",
      "Preparação para o Baile",
      "Tomar banho e se arrumar para o baile",
      "Tomar banho e se arrumar para o Baile",
      "Arrumar-se para o baile",
      "Arrumar para o baile",
    ],
    contentId: "dance-guidelines",
  },
  {
    titles: [
      '"Baile" + Lanche 30 minutos finais',
      "Baile + Lanche 30 minutos finais",
      "Baile + Lanche 30 min finais",
      "Baile + Lanche (30 minutos finais)",
      "Baile + Lanche nos 30 minutos finais do baile",
      "Baile + Lanche nos 30 minutos finais",
      "Baile e Lanche 30 minutos finais",
      "Baile + Lanche",
      "Baile e Lanche",
      "Baile / Lanche",
      "Baile",
    ],
    contentId: "dance",
  },
  {
    titles: [
      'Ensaio para o "Show de Variedades"/ Tempo livre para os jovens não envolvidos no ensaio',
      'Ensaio Geral para o "Show de Variedades" /Tempo Livre para os jovens não envolvidos no ensaio',
      "Ensaio para o Show de Variedades / Tempo Livre para os jovens não envolvidos no ensaio",
      "Ensaio Geral para o Show de Variedades / Tempo Livre para os jovens não envolvidos no ensaio",
      "Ensaio do Show de Variedades / Tempo Livre para os jovens não envolvidos no ensaio",
      "Ensaio do Show de Variedades",
      "Ensaio Geral do Show de Variedades",
      "Ensaio para o Show de Variedades",
      "Ensaio Geral para o Show de Variedades",
      "Ensaio Show de Variedades",
      "Ensaio Geral Show de Variedades",
    ],
    contentId: "variety-show-rehearsal",
  },
  {
    titles: [
      'Atividade "Show de Variedades"',
      "Atividade Show de Variedades",
      "Atividade do Show de Variedades",
      "Show de Variedades",
      "Show de Variedades (Atividade)",
      "Show de variedades",
    ],
    contentId: "variety-show",
  },
  {
    titles: [
      "Serão Vespertino do Casal Diretor (Rapazes)",
      "Serão Vespertino do Casal Diretor (Moças)",
      "Serão Vespertino do Casal Diretor - Rapazes",
      "Serão Vespertino do Casal Diretor - Moças",
      "Serão Vespertino do Casal Diretor — Rapazes",
      "Serão Vespertino do Casal Diretor — Moças",
      "Serão Vespertino do Casal Diretor para os Rapazes",
      "Serão Vespertino do Casal Diretor para as Moças",
      "Serão Vespertino Rapazes",
      "Serão Vespertino Moças",
      "Serão Vespertino dos Rapazes",
      "Serão Vespertino das Moças",
      "Devocional Vespertino do Casal Diretor - Rapazes",
      "Devocional Vespertino do Casal Diretor - Moças",
      "Devocional Vespertino (Rapazes)",
      "Devocional Vespertino (Moças)",
      "Devocional Vespertino A Família: Proclamação ao Mundo",
      "Serão Vespertino A Família: Proclamação ao Mundo",
    ],
    contentId: "family-devotional",
  },
  {
    titles: ["Serão Vespertino do Casal Diretor", "Serão Vespertino"],
    dates: ["2027-02-09"],
    contentId: "family-devotional",
  },
  {
    titles: [
      'Atividade "A Família:  Proclamação ao Mundo" (Rapazes)',
      'Atividade "A Família:  Proclamação ao Mundo" (Moças)',
      "Atividade A Família: Proclamação ao Mundo (Rapazes)",
      "Atividade A Família: Proclamação ao Mundo (Moças)",
      "Atividade A Família Proclamação ao Mundo (Rapazes)",
      "Atividade A Família Proclamação ao Mundo (Moças)",
      "A Família: Proclamação ao Mundo (Rapazes)",
      "A Família: Proclamação ao Mundo (Moças)",
      "A Família: Proclamação ao Mundo",
      "Atividade A Família: Proclamação ao Mundo",
      "Atividade A Família Proclamação ao Mundo",
      "A Família - Proclamação ao Mundo",
      "Proclamação ao Mundo",
      "Atividade Proclamação ao Mundo",
      "Atividade dos Rapazes e das Moças - A Família: Proclamação ao Mundo",
    ],
    contentId: "family-proclamation",
  },
  {
    titles: [
      'Ensaio do "Programa Musical" / Tempo livre para os jovens não envolvidos no ensaio',
      'Ensaio Geral do "Programa Musical" / Tempo Livre para os jovens não envolvidos no ensaio',
      "Ensaio do Programa Musical / Tempo Livre para os jovens não envolvidos no ensaio",
      "Ensaio Geral do Programa Musical / Tempo Livre para os jovens não envolvidos no ensaio",
      "Ensaio do Programa Musical / Tempo livre",
      "Ensaio Geral do Programa Musical / Tempo livre",
      "Ensaio do Programa Musical",
      "Ensaio Geral do Programa Musical",
      "Ensaio Programa Musical",
      "Ensaio Geral Programa Musical",
      "Ensaio final para o programa musical",
      "Ensaio Final para o Programa Musical",
    ],
    contentId: "musical-rehearsal",
  },
  {
    titles: [
      '"Programa Musical" e "Devocional" - Casal Diretor',
      "Programa Musical e Devocional - Casal Diretor",
      "Programa Musical e Devocional",
      "Programa Musical e Devocional do Casal Diretor",
      "Programa Musical / Devocional - Casal Diretor",
      "Programa Musical / Devocional do Casal Diretor",
      "Programa Musical e Devocional Noturno",
      "Programa Musical/Devocional Noturno",
      "Programa musical/Devocional noturno",
      "Programa Musical",
      "Atividade Programa Musical",
      "Devocional do Casal Diretor",
      "Devocional - Casal Diretor",
      "Devocional com o Casal Diretor",
      "Devocional Noturno do Casal Diretor",
    ],
    contentId: "musical-devotional",
  },
  {
    titles: [
      'Convite a Reverência para Prestar Testemunho e  "Reuniões de Testemunhos"',
      "Convite a Reverência para Prestar Testemunho e Reuniões de Testemunhos",
      "Convite à Reverência para Prestar Testemunho e Reuniões de Testemunhos",
      "Convite a Reverência para Prestar Testemunho e Reunião de Testemunhos",
      "Convite à Reverência e Reuniões de Testemunhos",
      "Reuniões de Testemunhos",
      "Reunião de Testemunhos",
      "Reuniões de Testemunho",
      "Reunião de Testemunho",
      "Reunião de Testemunho e Reverência",
      "Reunião de Testemunhos / Convite à Reverência",
      "Atividade de Testemunhos",
      "Testemunhos",
      "Testemunho",
    ],
    contentId: "testimonies",
  },
  {
    titles: [
      'Atividade "Conecte-se"',
      "Atividade Conecte-se",
      "Atividade Conecte se",
      "Atividade Conecte-Se",
      "Atividade de Conecte-se",
      "Conecte-se",
      "Conecte se",
      "Conecte-se (Atividade)",
    ],
    contentId: "connect",
  },
  {
    titles: [
      "Apresentação de Slides",
      "Apresentação de slides",
      "Apresentação Slides",
      "Atividade Apresentação de Slides",
      "Apresentação de Slides / Fotos",
      "Apresentação de slides e fotos",
      "Slides",
    ],
    contentId: "slides",
  },
  {
    titles: [
      'Atividade "O Que Vou Levar para Casa"',
      "Atividade O Que Vou Levar para Casa",
      "Atividade O que vou levar para casa",
      'Devocional "O que vou levar para casa"',
      "Devocional O que vou levar para casa",
      "Devocional O Que Vou Levar para Casa",
      "O Que Vou Levar para Casa",
      "O que vou levar para casa",
      "O Que Vou Levar para Casa (Atividade)",
      "Atividade O Que Levar para Casa",
      "O que vou levar para casa da companhia",
      "O que vou levar para casa da Companhia",
    ],
    contentId: "take-home",
  },
  {
    titles: [
      "Acordar e Se preparar para o dia",
      "Acordar e se preparar para o dia",
      "Acordar e Preparar-se para o Dia",
      "Acordar e preparar-se para o dia",
      "Acordar / Se preparar para o dia",
      "Acordar e se preparar",
    ],
    contentId: null,
  },
  {
    titles: [
      "Saída dos Participantes",
      "Saída dos participantes",
      "Saída de Participantes",
      "Saída dos Participantes (Check-out)",
      "Check-out dos Participantes",
      "Checkout dos Participantes",
    ],
    contentId: null,
  },
  {
    titles: [
      "Staff deve se recolher",
      "Staff se recolher",
      "A equipe deve se recolher",
      "Equipe deve se recolher",
      "Hora de Recolher",
      "Toque de Recolher",
      "Recolher",
    ],
    contentId: null,
  },
];

export function getHandbookContent(id: string): HandbookEntry | undefined {
  return CONTENT_BY_ID.get(id);
}
