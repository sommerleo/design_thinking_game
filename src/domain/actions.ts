import { createInitialGameState, DEFAULT_PLAYER_COUNT } from './setup';
import {
  areAllPlayersFinished,
  getCellById,
  getChoiceOptionAvailability,
  getCurrentPlayer,
  getFallbackCell,
  getGoalCell,
  getPlayerById,
  getSortedScores
} from './rules';
import type {
  ActiveInvestment,
  BoardCell,
  GameState,
  HistoryEntry,
  PendingMovement,
  PlayerSetupConfig,
  PlayerId,
  PlayerState
} from './types';

function createLogId(state: GameState): string {
  return `log-${state.history.length + 1}`;
}

function addHistoryEntry(
  state: GameState,
  text: string,
  kind: HistoryEntry['kind'],
  playerId?: PlayerId
): GameState {
  return {
    ...state,
    history: [
      ...state.history,
      {
        id: createLogId(state),
        round: state.round,
        kind,
        playerId,
        text
      }
    ]
  };
}

function replacePlayer(state: GameState, playerId: PlayerId, updater: (player: PlayerState) => PlayerState): GameState {
  return {
    ...state,
    players: state.players.map((player) => (player.id === playerId ? updater(player) : player))
  };
}

function updatePlayerMoney(state: GameState, playerId: PlayerId, delta: number): GameState {
  return replacePlayer(state, playerId, (player) => ({
    ...player,
    money: player.money + delta
  }));
}

function setPlayerPosition(state: GameState, playerId: PlayerId, positionCellId: string): GameState {
  return replacePlayer(state, playerId, (player) => ({
    ...player,
    positionCellId
  }));
}

function addInvestment(
  state: GameState,
  playerId: PlayerId,
  investment: Omit<ActiveInvestment, 'id'>
): GameState {
  return replacePlayer(state, playerId, (player) => ({
    ...player,
    investments: [
      ...player.investments,
      {
        ...investment,
        id: `${playerId}-investment-${player.investments.length + 1}-${state.round}`
      }
    ]
  }));
}

function updateInvestments(state: GameState, playerId: PlayerId): GameState {
  const player = getPlayerById(state, playerId);

  if (!player || player.investments.length === 0) {
    return state;
  }

  let moneyDelta = 0;
  const matured: ActiveInvestment[] = [];
  const remaining: ActiveInvestment[] = [];

  for (const investment of player.investments) {
    const nextTurnsRemaining = investment.turnsRemaining - 1;

    if (nextTurnsRemaining <= 0) {
      moneyDelta += investment.returnAmount;
      matured.push(investment);
    } else {
      remaining.push({
        ...investment,
        turnsRemaining: nextTurnsRemaining
      });
    }
  }

  let nextState = replacePlayer(state, playerId, (currentPlayer) => ({
    ...currentPlayer,
    money: currentPlayer.money + moneyDelta,
    investments: remaining
  }));

  for (const investment of matured) {
    nextState = addHistoryEntry(
      nextState,
      `${player.name} recebeu R$${investment.returnAmount} do investimento "${investment.label}".`,
      'money',
      playerId
    );
  }

  return nextState;
}

function finalizeGame(state: GameState, message: string): GameState {
  const ranking = getSortedScores(state);
  const topScore = ranking[0]?.score ?? 0;
  const winnerIds = ranking.filter((item) => item.score === topScore).map((item) => item.player.id);

  return {
    ...state,
    phase: 'game_over',
    pendingDecision: null,
    winnerIds,
    message
  };
}

function moveToNextActivePlayer(state: GameState): GameState {
  if (areAllPlayersFinished(state)) {
    return finalizeGame(state, 'Todos os jogadores chegaram ao SONHO.');
  }

  let nextIndex = state.currentPlayerIndex;
  let nextRound = state.round;

  for (let attempt = 0; attempt < state.players.length; attempt += 1) {
    nextIndex = (nextIndex + 1) % state.players.length;

    if (nextIndex === 0) {
      nextRound += 1;
    }

    if (!state.players[nextIndex].reachedGoal) {
      const advancedState: GameState = {
        ...state,
        currentPlayerIndex: nextIndex,
        round: nextRound,
        phase: 'ready',
        pendingDecision: null
      };

      return nextRound > state.maxRounds
        ? finalizeGame(
            {
              ...advancedState,
              round: state.maxRounds
            },
            'Limite maximo de rodadas atingido.'
          )
        : advancedState;
    }
  }

  return finalizeGame(state, 'Todos os jogadores chegaram ao SONHO.');
}

function completeTurn(state: GameState, playerId: PlayerId, message: string): GameState {
  const withInvestments = updateInvestments(
    {
      ...state,
      message
    },
    playerId
  );

  return moveToNextActivePlayer(withInvestments);
}

function rollDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

function applyMovement(
  state: GameState,
  movement: PendingMovement
): {
  state: GameState;
  landedCell: BoardCell | null;
} {
  let currentCellId = movement.currentCellId;
  let remainingSteps = movement.remainingSteps;
  let travelledCellIds = [...movement.travelledCellIds];

  while (remainingSteps > 0) {
    const currentCell = getCellById(state.board, currentCellId);

    if (!currentCell) {
      throw new Error('Casa de movimento invalida.');
    }

    if (currentCell.nextCellIds.length === 0) {
      break;
    }

    if (currentCell.nextCellIds.length > 1) {
      if (!currentCell.pathOptions || currentCell.pathOptions.length === 0) {
        throw new Error('Casa de decisao sem opcoes configuradas.');
      }

      const stateAtDecision = setPlayerPosition(state, movement.playerId, currentCellId);

      const pendingState: GameState = {
          ...stateAtDecision,
          phase: 'awaiting_path',
          pendingDecision: {
            type: 'path',
            playerId: movement.playerId,
            cellId: currentCell.id,
            options: currentCell.pathOptions,
            movement: {
              ...movement,
              currentCellId,
              remainingSteps,
              travelledCellIds
            }
          },
          message: 'Escolha um caminho para continuar o deslocamento.'
        };

      return {
        state: pendingState,
        landedCell: null as BoardCell | null
      };
    }

    currentCellId = currentCell.nextCellIds[0];
    travelledCellIds = [...travelledCellIds, currentCellId];
    remainingSteps -= 1;
  }

  const movedState = setPlayerPosition(state, movement.playerId, currentCellId);
  const landedCell = getCellById(movedState.board, currentCellId);

  if (!landedCell) {
    throw new Error('Casa final nao encontrada.');
  }

  return {
    state: movedState,
    landedCell
  };
}

function resolveCellEffect(state: GameState, playerId: PlayerId, cell: BoardCell): GameState {
  const player = getPlayerById(state, playerId);

  if (!player) {
    return state;
  }

  switch (cell.type) {
    case 'START':
      return completeTurn(
        addHistoryEntry(state, `${player.name} voltou para CASA.`, 'move', playerId),
        playerId,
        `${player.name} encerrou o turno em CASA.`
      );
    case 'GAIN': {
      const amount = cell.amount ?? 0;
      const withMoney = updatePlayerMoney(state, playerId, amount);
      const withLog = addHistoryEntry(
        withMoney,
        `${player.name} ganhou R$${amount} em "${cell.label}".`,
        'money',
        playerId
      );

      return completeTurn(withLog, playerId, `${player.name} recebeu R$${amount}.`);
    }
    case 'SPEND': {
      const amount = cell.amount ?? 0;
      const withMoney = updatePlayerMoney(state, playerId, -amount);
      const withLog = addHistoryEntry(
        withMoney,
        `${player.name} gastou R$${amount} em "${cell.label}".`,
        'money',
        playerId
      );

      return completeTurn(withLog, playerId, `${player.name} gastou R$${amount}.`);
    }
    case 'RISK': {
      const cards = cell.riskCards ?? [];
      const card = cards[Math.floor(Math.random() * cards.length)];

      if (!card) {
        return completeTurn(state, playerId, `${player.name} passou por um risco sem efeito.`);
      }

      const withMoney = updatePlayerMoney(state, playerId, card.amount);
      const verb = card.amount >= 0 ? 'ganhou' : 'gastou';
      const withLog = addHistoryEntry(
        withMoney,
        `${player.name} caiu em "${card.label}" e ${verb} R$${Math.abs(card.amount)}.`,
        'money',
        playerId
      );

      return completeTurn(withLog, playerId, `${player.name}: ${card.label}. ${card.description}`);
    }
    case 'CHOICE': {
      const options = cell.choiceOptions ?? [];

      if (options.length === 0) {
        return completeTurn(state, playerId, `${player.name} nao encontrou uma escolha valida.`);
      }

      return {
        ...state,
        phase: 'awaiting_choice',
        pendingDecision: {
          type: 'choice',
          playerId,
          cellId: cell.id,
          options
        },
        message: `${player.name} precisa escolher entre consumo e investimento.`
      };
    }
    case 'WORK': {
      const effect = cell.workEffect;

      if (!effect) {
        return completeTurn(state, playerId, `${player.name} passou por uma casa de trabalho sem regra.`);
      }

      const withWork = replacePlayer(state, playerId, (currentPlayer) => ({
        ...currentPlayer,
        skipTurns: effect.skipTurns,
        skipReward: effect.reward
      }));
      const withLog = addHistoryEntry(
        withWork,
        `${player.name} vai perder ${effect.skipTurns} rodada(s) em "${cell.label}" e depois recebe R$${effect.reward}.`,
        'decision',
        playerId
      );

      return completeTurn(withLog, playerId, effect.description);
    }
    case 'INVEST': {
      const effect = cell.investmentEffect;

      if (!effect) {
        return completeTurn(state, playerId, `${player.name} passou por uma casa de investimento sem regra.`);
      }

      if (player.money < effect.cost) {
        const withLog = addHistoryEntry(
          state,
          `${player.name} nao tinha saldo para investir R$${effect.cost} em "${cell.label}".`,
          'decision',
          playerId
        );

        return completeTurn(withLog, playerId, `${player.name} nao tinha saldo para investir.`);
      }

      const withCost = updatePlayerMoney(state, playerId, -effect.cost);
      const withInvestment = addInvestment(withCost, playerId, {
        label: cell.label,
        turnsRemaining: effect.turns,
        returnAmount: effect.returnAmount,
        sourceCellId: cell.id
      });
      const withLog = addHistoryEntry(
        withInvestment,
        `${player.name} investiu R$${effect.cost} em "${cell.label}" para receber R$${effect.returnAmount} em ${effect.turns} rodada(s).`,
        'decision',
        playerId
      );

      return completeTurn(withLog, playerId, effect.description);
    }
    case 'PATH_DECISION':
      return completeTurn(
        addHistoryEntry(state, `${player.name} chegou a uma bifurcacao em "${cell.label}".`, 'decision', playerId),
        playerId,
        `${player.name} parou em uma bifurcacao e seguira no proximo turno.`
      );
    case 'GOAL': {
      const dreamCost = cell.dreamCost ?? getGoalCell(state).dreamCost ?? 0;

      if (player.money >= dreamCost) {
        const withGoal = replacePlayer(state, playerId, (currentPlayer) => ({
          ...currentPlayer,
          reachedGoal: true,
          finishedRound: state.round
        }));
        const withLog = addHistoryEntry(
          withGoal,
          `${player.name} realizou o SONHO com R$${player.money}.`,
          'decision',
          playerId
        );

        return completeTurn(withLog, playerId, `${player.name} realizou o SONHO.`);
      }

      const fallbackCell = getFallbackCell(state);
      const withFallback = setPlayerPosition(state, playerId, fallbackCell.id);
      const withLog = addHistoryEntry(
        withFallback,
        `${player.name} chegou ao SONHO sem R$${dreamCost} e voltou para "${fallbackCell.label}".`,
        'decision',
        playerId
      );

      return completeTurn(
        withLog,
        playerId,
        `${player.name} ainda nao tem saldo suficiente para o SONHO e precisou voltar.`
      );
    }
    default:
      return completeTurn(state, playerId, `${player.name} terminou o turno.`);
  }
}

export function resetGame(
  playerCount = DEFAULT_PLAYER_COUNT,
  playerSetup: PlayerSetupConfig[] = []
): GameState {
  return createInitialGameState(playerCount, playerSetup);
}

export function takeTurn(state: GameState): GameState {
  if (state.phase !== 'ready') {
    return state;
  }

  const player = getCurrentPlayer(state);

  if (!player || player.reachedGoal) {
    return moveToNextActivePlayer(state);
  }

  if (player.skipTurns > 0) {
    let skippedState = replacePlayer(state, player.id, (currentPlayer) => {
      const remainingSkipTurns = currentPlayer.skipTurns - 1;

      return {
        ...currentPlayer,
        skipTurns: remainingSkipTurns,
        money: currentPlayer.money + (remainingSkipTurns === 0 ? currentPlayer.skipReward : 0),
        skipReward: remainingSkipTurns === 0 ? 0 : currentPlayer.skipReward
      };
    });

    skippedState = addHistoryEntry(
      skippedState,
      `${player.name} ficou sem jogar neste turno.`,
      'turn',
      player.id
    );

    if (player.skipTurns - 1 === 0 && player.skipReward > 0) {
      skippedState = addHistoryEntry(
        skippedState,
        `${player.name} concluiu o trabalho e recebeu R$${player.skipReward}.`,
        'money',
        player.id
      );
    }

    return completeTurn(skippedState, player.id, `${player.name} esta aguardando o retorno do trabalho.`);
  }

  const roll = rollDie();
  let rolledState = addHistoryEntry(
    {
      ...state,
      lastRoll: roll
    },
    `${player.name} rolou o dado e tirou ${roll}.`,
    'turn',
    player.id
  );

  const movement = applyMovement(rolledState, {
    playerId: player.id,
    currentCellId: player.positionCellId,
    remainingSteps: roll,
    travelledCellIds: [player.positionCellId],
    roll
  });

  rolledState = movement.state;

  if (!movement.landedCell) {
    return rolledState;
  }

  rolledState = addHistoryEntry(
    rolledState,
    `${player.name} parou em "${movement.landedCell.label}".`,
    'move',
    player.id
  );

  return resolveCellEffect(rolledState, player.id, movement.landedCell);
}

export function choosePath(state: GameState, optionId: string): GameState {
  const pendingDecision = state.pendingDecision;

  if (!pendingDecision || pendingDecision.type !== 'path' || state.phase !== 'awaiting_path') {
    return state;
  }

  const option = pendingDecision.options.find((item) => item.id === optionId);

  if (!option) {
    return state;
  }

  let nextState = addHistoryEntry(
    state,
    `${getPlayerById(state, pendingDecision.playerId)?.name ?? 'Jogador'} escolheu "${option.label}".`,
    'decision',
    pendingDecision.playerId
  );

  const movement = applyMovement(
    {
      ...nextState,
      phase: 'ready',
      pendingDecision: null
    },
    {
      ...pendingDecision.movement,
      currentCellId: option.nextCellId,
      remainingSteps: pendingDecision.movement.remainingSteps - 1,
      travelledCellIds: [...pendingDecision.movement.travelledCellIds, option.nextCellId]
    }
  );

  nextState = movement.state;

  if (!movement.landedCell) {
    return nextState;
  }

  nextState = addHistoryEntry(
    nextState,
    `${getPlayerById(nextState, pendingDecision.playerId)?.name ?? 'Jogador'} parou em "${movement.landedCell.label}".`,
    'move',
    pendingDecision.playerId
  );

  return resolveCellEffect(nextState, pendingDecision.playerId, movement.landedCell);
}

export function resolveChoice(state: GameState, optionId: string): GameState {
  const pendingDecision = state.pendingDecision;

  if (!pendingDecision || pendingDecision.type !== 'choice' || state.phase !== 'awaiting_choice') {
    return state;
  }

  const option = pendingDecision.options.find((item) => item.id === optionId);
  const player = option ? getPlayerById(state, pendingDecision.playerId) : null;

  if (!option || !player) {
    return state;
  }

  if (!getChoiceOptionAvailability(player, option)) {
    return {
      ...state,
      message: `${player.name} nao tem saldo suficiente para essa opcao de investimento.`
    };
  }

  let nextState: GameState = {
    ...state,
    phase: 'ready',
    pendingDecision: null
  };

  if (option.kind === 'consume') {
    nextState = updatePlayerMoney(nextState, player.id, -option.cost);
    nextState = addHistoryEntry(
      nextState,
      `${player.name} escolheu "${option.label}" e gastou R$${option.cost}.`,
      'decision',
      player.id
    );
  } else {
    nextState = updatePlayerMoney(nextState, player.id, -option.cost);
    nextState = addInvestment(nextState, player.id, {
      label: option.label,
      turnsRemaining: option.investmentTurns ?? 2,
      returnAmount: option.investmentReturn ?? option.cost,
      sourceCellId: pendingDecision.cellId
    });
    nextState = addHistoryEntry(
      nextState,
      `${player.name} investiu R$${option.cost} em "${option.label}" para receber R$${option.investmentReturn ?? option.cost}.`,
      'decision',
      player.id
    );
  }

  return completeTurn(nextState, player.id, option.description);
}
