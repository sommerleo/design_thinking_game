export type PlayerId = 'P1' | 'P2' | 'P3' | 'P4';

export type CellType =
  | 'START'
  | 'GOAL'
  | 'GAIN'
  | 'SPEND'
  | 'RISK'
  | 'CHOICE'
  | 'WORK'
  | 'INVEST'
  | 'PATH_DECISION';

export type PathOption = {
  id: string;
  label: string;
  description: string;
  nextCellId: string;
};

export type RiskCard = {
  id: string;
  label: string;
  description: string;
  amount: number;
};

export type ChoiceOption = {
  id: string;
  label: string;
  description: string;
  kind: 'consume' | 'invest';
  cost: number;
  immediateMoney?: number;
  investmentTurns?: number;
  investmentReturn?: number;
};

export type WorkEffect = {
  skipTurns: number;
  reward: number;
  description: string;
};

export type InvestmentTemplate = {
  cost: number;
  returnAmount: number;
  turns: number;
  description: string;
};

export type BoardCell = {
  id: string;
  label: string;
  description: string;
  type: CellType;
  x: number;
  y: number;
  progress: number;
  nextCellIds: string[];
  amount?: number;
  pathOptions?: PathOption[];
  riskCards?: RiskCard[];
  choiceOptions?: ChoiceOption[];
  workEffect?: WorkEffect;
  investmentEffect?: InvestmentTemplate;
  dreamCost?: number;
};

export type BoardState = {
  cells: BoardCell[];
  startCellId: string;
  goalCellId: string;
};

export type ActiveInvestment = {
  id: string;
  label: string;
  turnsRemaining: number;
  returnAmount: number;
  sourceCellId: string;
};

export type PlayerSetupConfig = {
  name: string;
  dream: string;
  mascot: string;
  color?: string;
};

export type PlayerState = {
  id: PlayerId;
  name: string;
  color: string;
  dream: string;
  mascot: string;
  money: number;
  positionCellId: string;
  skipTurns: number;
  skipReward: number;
  investments: ActiveInvestment[];
  reachedGoal: boolean;
  finishedRound: number | null;
};

export type PendingMovement = {
  playerId: PlayerId;
  currentCellId: string;
  remainingSteps: number;
  travelledCellIds: string[];
  roll: number;
};

export type PendingDecision =
  | {
      type: 'path';
      playerId: PlayerId;
      cellId: string;
      options: PathOption[];
      movement: PendingMovement;
    }
  | {
      type: 'choice';
      playerId: PlayerId;
      cellId: string;
      options: ChoiceOption[];
    };

export type HistoryEntry = {
  id: string;
  round: number;
  playerId?: PlayerId;
  kind: 'turn' | 'move' | 'money' | 'decision' | 'system';
  text: string;
};

export type GameState = {
  version: number;
  board: BoardState;
  players: PlayerState[];
  currentPlayerIndex: number;
  round: number;
  maxRounds: number;
  phase: 'ready' | 'awaiting_path' | 'awaiting_choice' | 'game_over';
  pendingDecision: PendingDecision | null;
  lastRoll: number | null;
  history: HistoryEntry[];
  winnerIds: PlayerId[];
  message: string;
};

export type UiState = {
  hoveredCellId: string | null;
  zoom: number;
};
