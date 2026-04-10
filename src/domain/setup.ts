import type {
  BoardCell,
  ChoiceOption,
  GameState,
  InvestmentTemplate,
  PathOption,
  PlayerSetupConfig,
  PlayerId,
  PlayerState,
  RiskCard,
  WorkEffect
} from './types';

export const DEFAULT_PLAYER_COUNT = 2;
export const MAX_PLAYERS = 4;
export const MIN_PLAYERS = 2;
export const DREAM_COST = 100;
export const MAX_ROUNDS = 20;
export const GAME_VERSION = 3;

export const DREAM_OPTIONS = [
  'Bicicleta turbo',
  'Patins brilhantes',
  'Kit de robotica',
  'Violao colorido',
  'Viagem divertida',
  'Biblioteca magica'
];

export const MASCOT_OPTIONS = ['Foguete', 'Panda', 'Polvo', 'Dino', 'Raposa', 'Abelha'];

export const PLAYER_TEMPLATES: Array<{
  id: PlayerId;
  name: string;
  color: string;
  dream: string;
  mascot: string;
}> = [
  { id: 'P1', name: 'Lia', color: '#ff7b54', dream: DREAM_OPTIONS[0], mascot: MASCOT_OPTIONS[0] },
  { id: 'P2', name: 'Bento', color: '#31c2b4', dream: DREAM_OPTIONS[1], mascot: MASCOT_OPTIONS[1] },
  { id: 'P3', name: 'Nina', color: '#6b8cff', dream: DREAM_OPTIONS[2], mascot: MASCOT_OPTIONS[2] },
  { id: 'P4', name: 'Caio', color: '#ffcf5a', dream: DREAM_OPTIONS[3], mascot: MASCOT_OPTIONS[3] }
];

function riskCards(cards: Array<[string, string, number]>): RiskCard[] {
  return cards.map(([label, description, amount], index) => ({
    id: `risk-${label}-${index}`,
    label,
    description,
    amount
  }));
}

function choiceOptions(options: ChoiceOption[]): ChoiceOption[] {
  return options;
}

function workEffect(skipTurns: number, reward: number, description: string): WorkEffect {
  return {
    skipTurns,
    reward,
    description
  };
}

function investmentEffect(cost: number, returnAmount: number, turns: number, description: string): InvestmentTemplate {
  return {
    cost,
    returnAmount,
    turns,
    description
  };
}

function pathOptions(options: PathOption[]): PathOption[] {
  return options;
}

function cell(config: BoardCell): BoardCell {
  return config;
}

export function createBoardCells(): BoardCell[] {
  return [
    cell({
      id: 'home',
      label: 'CASA',
      description: 'Ponto de partida. Cada jogador comeca com R$50.',
      type: 'START',
      x: 0,
      y: 4,
      progress: 0,
      nextCellIds: ['gain-1']
    }),
    cell({
      id: 'gain-1',
      label: 'Mesada',
      description: 'Recebe uma entrada de dinheiro.',
      type: 'GAIN',
      x: 1,
      y: 4,
      progress: 1,
      nextCellIds: ['spend-1'],
      amount: 10
    }),
    cell({
      id: 'spend-1',
      label: 'Material',
      description: 'Compra obrigatoria para a escola.',
      type: 'SPEND',
      x: 2,
      y: 4,
      progress: 2,
      nextCellIds: ['decision-1'],
      amount: 10
    }),
    cell({
      id: 'decision-1',
      label: 'Escolha 1',
      description: 'Primeira bifurcacao entre caminho seguro e caminho rapido.',
      type: 'PATH_DECISION',
      x: 3,
      y: 4,
      progress: 3,
      nextCellIds: ['safe-1', 'fast-1'],
      pathOptions: pathOptions([
        {
          id: 'route-safe-1',
          label: 'Caminho seguro',
          description: 'Mais controle e ganho moderado.',
          nextCellId: 'safe-1'
        },
        {
          id: 'route-fast-1',
          label: 'Caminho rapido',
          description: 'Mais curto, mas com evento inesperado.',
          nextCellId: 'fast-1'
        }
      ])
    }),
    cell({
      id: 'safe-1',
      label: 'Boa venda',
      description: 'Venda planejada em dia movimentado.',
      type: 'GAIN',
      x: 4,
      y: 3,
      progress: 4,
      nextCellIds: ['safe-2'],
      amount: 15
    }),
    cell({
      id: 'safe-2',
      label: 'Cofrinho',
      description: 'Investimento simples com retorno futuro.',
      type: 'INVEST',
      x: 5,
      y: 2,
      progress: 5,
      nextCellIds: ['merge-1'],
      investmentEffect: investmentEffect(10, 25, 3, 'Guardar no cofrinho rende depois de 3 rodadas.')
    }),
    cell({
      id: 'merge-1',
      label: 'Feira',
      description: 'Ponto de encontro dos caminhos.',
      type: 'GAIN',
      x: 6,
      y: 4,
      progress: 6,
      nextCellIds: ['choice-1'],
      amount: 10
    }),
    cell({
      id: 'fast-1',
      label: 'Imprevisto',
      description: 'O caminho rapido expoe mais a riscos.',
      type: 'RISK',
      x: 4,
      y: 5,
      progress: 4,
      nextCellIds: ['fast-2'],
      riskCards: riskCards([
        ['Urgencia medica', 'Consulta inesperada.', -20],
        ['Brinquedo quebrou', 'Foi preciso consertar.', -13],
        ['Achou dinheiro', 'Voce encontrou uma nota esquecida.', 10]
      ])
    }),
    cell({
      id: 'fast-2',
      label: 'Troco',
      description: 'Mesmo no caminho arriscado, da para ganhar algo.',
      type: 'GAIN',
      x: 5,
      y: 6,
      progress: 5,
      nextCellIds: ['merge-1'],
      amount: 10
    }),
    cell({
      id: 'choice-1',
      label: 'Doce ou banca',
      description: 'Decisao entre consumo imediato e retorno futuro.',
      type: 'CHOICE',
      x: 7,
      y: 4,
      progress: 7,
      nextCellIds: ['decision-2'],
      choiceOptions: choiceOptions([
        {
          id: 'choice-1-consume',
          label: 'Comprar doce',
          description: 'Gasta R$10 e aproveita agora.',
          kind: 'consume',
          cost: 10
        },
        {
          id: 'choice-1-invest',
          label: 'Vender limonada',
          description: 'Investe R$10 e recebe R$25 em 3 rodadas.',
          kind: 'invest',
          cost: 10,
          investmentTurns: 3,
          investmentReturn: 25
        }
      ])
    }),
    cell({
      id: 'decision-2',
      label: 'Escolha 2',
      description: 'Agora o jogador escolhe entre consistencia e consumo.',
      type: 'PATH_DECISION',
      x: 8,
      y: 4,
      progress: 8,
      nextCellIds: ['safe-3', 'consume-1'],
      pathOptions: pathOptions([
        {
          id: 'route-safe-2',
          label: 'Seguro',
          description: 'Mais ganho e menos perda.',
          nextCellId: 'safe-3'
        },
        {
          id: 'route-consume-2',
          label: 'Consumo',
          description: 'Mais escolhas e mais gastos.',
          nextCellId: 'consume-1'
        }
      ])
    }),
    cell({
      id: 'safe-3',
      label: 'Presente',
      description: 'Recebe dinheiro por ajudar em casa.',
      type: 'GAIN',
      x: 9,
      y: 3,
      progress: 9,
      nextCellIds: ['safe-4'],
      amount: 15
    }),
    cell({
      id: 'safe-4',
      label: 'Tarefas',
      description: 'Sacrifica uma rodada e aprende disciplina.',
      type: 'WORK',
      x: 10,
      y: 2,
      progress: 10,
      nextCellIds: ['merge-2'],
      workEffect: workEffect(1, 0, 'Fazer tarefas em casa ensina responsabilidade.')
    }),
    cell({
      id: 'merge-2',
      label: 'Parque',
      description: 'O caminho volta a se unir.',
      type: 'GAIN',
      x: 11,
      y: 4,
      progress: 11,
      nextCellIds: ['risk-2'],
      amount: 10
    }),
    cell({
      id: 'consume-1',
      label: 'Brinquedo ou caixa',
      description: 'Outra escolha entre prazer imediato e paciencia.',
      type: 'CHOICE',
      x: 9,
      y: 5,
      progress: 9,
      nextCellIds: ['consume-2'],
      choiceOptions: choiceOptions([
        {
          id: 'choice-2-consume',
          label: 'Comprar brinquedo',
          description: 'Gasta R$15 agora.',
          kind: 'consume',
          cost: 15
        },
        {
          id: 'choice-2-invest',
          label: 'Guardar na caixa',
          description: 'Investe R$10 para receber R$20 em 2 rodadas.',
          kind: 'invest',
          cost: 10,
          investmentTurns: 2,
          investmentReturn: 20
        }
      ])
    }),
    cell({
      id: 'consume-2',
      label: 'Lanche',
      description: 'Gasto obrigatorio de uma saida.',
      type: 'SPEND',
      x: 10,
      y: 6,
      progress: 10,
      nextCellIds: ['merge-2'],
      amount: 12
    }),
    cell({
      id: 'risk-2',
      label: 'Imprevisto 2',
      description: 'Evento inesperado no meio da jornada.',
      type: 'RISK',
      x: 12,
      y: 4,
      progress: 12,
      nextCellIds: ['decision-3'],
      riskCards: riskCards([
        ['Animal doente', 'Foi preciso comprar remedio.', -10],
        ['Achado', 'Voce encontrou moedas na mochila.', 10],
        ['Roupa rasgou', 'Precisou consertar.', -12]
      ])
    }),
    cell({
      id: 'decision-3',
      label: 'Escolha 3',
      description: 'Bifurcacao entre mais seguranca e atalho instavel.',
      type: 'PATH_DECISION',
      x: 13,
      y: 4,
      progress: 13,
      nextCellIds: ['safe-5', 'fast-3'],
      pathOptions: pathOptions([
        {
          id: 'route-safe-3',
          label: 'Seguro',
          description: 'Mais previsivel e com investimento.',
          nextCellId: 'safe-5'
        },
        {
          id: 'route-fast-3',
          label: 'Rapido',
          description: 'Mais curto, porem com perdas possiveis.',
          nextCellId: 'fast-3'
        }
      ])
    }),
    cell({
      id: 'safe-5',
      label: 'Ajudou vizinho',
      description: 'Recebe por um trabalho pequeno.',
      type: 'GAIN',
      x: 14,
      y: 3,
      progress: 14,
      nextCellIds: ['safe-6'],
      amount: 12
    }),
    cell({
      id: 'safe-6',
      label: 'Horta',
      description: 'Investimento com retorno melhor depois.',
      type: 'INVEST',
      x: 15,
      y: 2,
      progress: 15,
      nextCellIds: ['merge-3'],
      investmentEffect: investmentEffect(15, 30, 3, 'Montar uma horta rende depois de 3 rodadas.')
    }),
    cell({
      id: 'merge-3',
      label: 'Rua principal',
      description: 'Os caminhos se encontram de novo.',
      type: 'GAIN',
      x: 16,
      y: 4,
      progress: 16,
      nextCellIds: ['work-1'],
      amount: 10
    }),
    cell({
      id: 'fast-3',
      label: 'Chuva forte',
      description: 'O atalho traz mais variacao.',
      type: 'RISK',
      x: 14,
      y: 5,
      progress: 14,
      nextCellIds: ['fast-4'],
      riskCards: riskCards([
        ['Perdeu o onibus', 'Gastou para voltar pra casa.', -10],
        ['Venda surpresa', 'Vendeu tudo mais rapido.', 15],
        ['Item quebrado', 'Precisou repor um material.', -18]
      ])
    }),
    cell({
      id: 'fast-4',
      label: 'Conserto',
      description: 'Gasto obrigatorio por usar o atalho.',
      type: 'SPEND',
      x: 15,
      y: 6,
      progress: 15,
      nextCellIds: ['merge-3'],
      amount: 18
    }),
    cell({
      id: 'work-1',
      label: 'Mercado',
      description: 'Fica 2 rodadas sem jogar e recebe recompensa depois.',
      type: 'WORK',
      x: 17,
      y: 4,
      progress: 17,
      nextCellIds: ['decision-4'],
      workEffect: workEffect(2, 25, 'Trabalhar no mercado rende depois de um esforco continuo.')
    }),
    cell({
      id: 'decision-4',
      label: 'Escolha 4',
      description: 'Agora a rota pode ser segura, rapida ou de consumo.',
      type: 'PATH_DECISION',
      x: 18,
      y: 4,
      progress: 18,
      nextCellIds: ['safe-7', 'fast-5', 'consume-3'],
      pathOptions: pathOptions([
        {
          id: 'route-safe-4',
          label: 'Seguro',
          description: 'Mais longo e mais estavel.',
          nextCellId: 'safe-7'
        },
        {
          id: 'route-fast-4',
          label: 'Rapido',
          description: 'Atalho com alta variabilidade.',
          nextCellId: 'fast-5'
        },
        {
          id: 'route-consume-4',
          label: 'Consumo',
          description: 'Mais escolhas e maior exposicao a gastos.',
          nextCellId: 'consume-3'
        }
      ])
    }),
    cell({
      id: 'safe-7',
      label: 'Aula extra',
      description: 'Ganho por manter rotina.',
      type: 'GAIN',
      x: 19,
      y: 3,
      progress: 19,
      nextCellIds: ['safe-8'],
      amount: 15
    }),
    cell({
      id: 'safe-8',
      label: 'Premio',
      description: 'Recompensa por planejamento.',
      type: 'GAIN',
      x: 20,
      y: 2,
      progress: 20,
      nextCellIds: ['merge-4'],
      amount: 12
    }),
    cell({
      id: 'merge-4',
      label: 'Praca',
      description: 'Tudo volta ao caminho principal.',
      type: 'GAIN',
      x: 21,
      y: 4,
      progress: 21,
      nextCellIds: ['decision-5'],
      amount: 10
    }),
    cell({
      id: 'fast-5',
      label: 'Sorte ou azar',
      description: 'Evento de alto risco e rota mais curta.',
      type: 'RISK',
      x: 19,
      y: 5,
      progress: 19,
      nextCellIds: ['merge-4'],
      riskCards: riskCards([
        ['Achou cupom', 'Economizou no passeio.', 12],
        ['Celular quebrou', 'Precisou gastar para arrumar.', -20],
        ['Doacao', 'Recebeu ajuda inesperada.', 10]
      ])
    }),
    cell({
      id: 'consume-3',
      label: 'Consumo 3',
      description: 'Escolha entre comprar agora ou plantar para colher depois.',
      type: 'CHOICE',
      x: 19,
      y: 6,
      progress: 19,
      nextCellIds: ['consume-4'],
      choiceOptions: choiceOptions([
        {
          id: 'choice-3-consume',
          label: 'Comprar acessorio',
          description: 'Gasta R$15 por satisfacao imediata.',
          kind: 'consume',
          cost: 15
        },
        {
          id: 'choice-3-invest',
          label: 'Montar kit de sementes',
          description: 'Investe R$15 e recebe R$35 em 3 rodadas.',
          kind: 'invest',
          cost: 15,
          investmentTurns: 3,
          investmentReturn: 35
        }
      ])
    }),
    cell({
      id: 'consume-4',
      label: 'Cinema',
      description: 'Gasto obrigatorio de lazer.',
      type: 'SPEND',
      x: 20,
      y: 6,
      progress: 20,
      nextCellIds: ['merge-4'],
      amount: 15
    }),
    cell({
      id: 'decision-5',
      label: 'Escolha 5',
      description: 'Ultima bifurcacao antes do sonho.',
      type: 'PATH_DECISION',
      x: 22,
      y: 4,
      progress: 22,
      nextCellIds: ['invest-5', 'risk-5'],
      pathOptions: pathOptions([
        {
          id: 'route-invest-5',
          label: 'Investir',
          description: 'Tenta crescer antes da reta final.',
          nextCellId: 'invest-5'
        },
        {
          id: 'route-risk-5',
          label: 'Risco alto',
          description: 'Pode perder tempo, mas ainda rende alguma variacao.',
          nextCellId: 'risk-5'
        }
      ])
    }),
    cell({
      id: 'invest-5',
      label: 'Mini negocio',
      description: 'Investimento final antes do sonho.',
      type: 'INVEST',
      x: 23,
      y: 3,
      progress: 23,
      nextCellIds: ['merge-5'],
      investmentEffect: investmentEffect(20, 35, 3, 'Pequeno negocio com retorno em 3 rodadas.')
    }),
    cell({
      id: 'merge-5',
      label: 'Reta final',
      description: 'Ultimo impulso antes do sonho.',
      type: 'GAIN',
      x: 24,
      y: 4,
      progress: 24,
      nextCellIds: ['dream'],
      amount: 12
    }),
    cell({
      id: 'risk-5',
      label: 'Susto final',
      description: 'Evento inesperado perto do fim.',
      type: 'RISK',
      x: 23,
      y: 5,
      progress: 23,
      nextCellIds: ['work-5'],
      riskCards: riskCards([
        ['Material perdido', 'Precisou repor um item.', -15],
        ['Presente surpresa', 'Recebeu ajuda inesperada.', 15],
        ['Animal doente', 'Foi preciso comprar remedio.', -10]
      ])
    }),
    cell({
      id: 'work-5',
      label: 'Ajudar os avos',
      description: 'Fica 3 rodadas sem jogar e recebe premio depois.',
      type: 'WORK',
      x: 24,
      y: 6,
      progress: 24,
      nextCellIds: ['merge-5'],
      workEffect: workEffect(3, 30, 'Esforco longo com recompensa melhor.')
    }),
    cell({
      id: 'dream',
      label: 'SONHO',
      description: 'Chegar aqui nao basta. E preciso ter dinheiro para realizar o sonho.',
      type: 'GOAL',
      x: 25,
      y: 4,
      progress: 25,
      nextCellIds: [],
      dreamCost: DREAM_COST
    })
  ];
}

export function createInitialPlayers(
  playerCount = DEFAULT_PLAYER_COUNT,
  playerSetup: PlayerSetupConfig[] = []
): PlayerState[] {
  return PLAYER_TEMPLATES.slice(0, Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, playerCount))).map(
    (player, index) => {
      const setup = playerSetup[index];

      return {
        id: player.id,
        name: setup?.name.trim() ? setup.name.trim() : player.name,
        color: setup?.color ?? player.color,
        dream: setup?.dream.trim() ? setup.dream.trim() : player.dream,
        mascot: setup?.mascot.trim() ? setup.mascot.trim() : player.mascot,
        money: 50,
        positionCellId: 'home',
        skipTurns: 0,
        skipReward: 0,
        investments: [],
        reachedGoal: false,
        finishedRound: null
      };
    }
  );
}

export function createInitialGameState(
  playerCount = DEFAULT_PLAYER_COUNT,
  playerSetup: PlayerSetupConfig[] = []
): GameState {
  return {
    version: GAME_VERSION,
    board: {
      cells: createBoardCells(),
      startCellId: 'home',
      goalCellId: 'dream'
    },
    players: createInitialPlayers(playerCount, playerSetup),
    currentPlayerIndex: 0,
    round: 1,
    maxRounds: MAX_ROUNDS,
    phase: 'ready',
    pendingDecision: null,
    lastRoll: null,
    history: [
      {
        id: 'log-start',
        round: 1,
        kind: 'system',
        text: 'Nova partida criada. Todos comecam na CASA com R$50.'
      }
    ],
    winnerIds: [],
    message: 'Lance o dado e comece a jornada financeira.'
  };
}
