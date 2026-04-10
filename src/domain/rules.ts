import type { BoardCell, BoardState, ChoiceOption, GameState, PlayerId, PlayerState } from './types';

export function getCellById(board: BoardState, cellId: string): BoardCell | null {
  return board.cells.find((cell) => cell.id === cellId) ?? null;
}

export function getPlayerById(state: GameState, playerId: PlayerId): PlayerState | null {
  return state.players.find((player) => player.id === playerId) ?? null;
}

export function getCurrentPlayer(state: GameState): PlayerState {
  return state.players[state.currentPlayerIndex];
}

export function getGoalCell(state: GameState): BoardCell {
  const goalCell = getCellById(state.board, state.board.goalCellId);

  if (!goalCell) {
    throw new Error('Tabuleiro sem casa final.');
  }

  return goalCell;
}

export function getFallbackCell(state: GameState): BoardCell {
  const targetProgress = getGoalCell(state).progress * 0.6;
  const eligibleCells = state.board.cells
    .filter((cell) => cell.type !== 'GOAL')
    .sort((left, right) => left.progress - right.progress);

  const fallbackCell =
    eligibleCells.find((cell) => cell.progress >= targetProgress) ?? eligibleCells[eligibleCells.length - 1];

  if (!fallbackCell) {
    throw new Error('Nao foi possivel calcular a casa de retorno.');
  }

  return fallbackCell;
}

export function getChoiceOptionAvailability(player: PlayerState, option: ChoiceOption): boolean {
  return option.kind === 'consume' ? true : player.money >= option.cost;
}

export function getPlayerScore(player: PlayerState): number {
  const positiveMoneyScore = Math.floor(Math.max(player.money, 0) / 10) * 10;
  const debtPenalty = Math.floor(Math.max(-player.money, 0) / 10) * 10;

  return (player.reachedGoal ? 50 : 0) + positiveMoneyScore - debtPenalty;
}

export function getSortedScores(state: GameState): Array<{ player: PlayerState; score: number }> {
  return [...state.players]
    .map((player) => ({
      player,
      score: getPlayerScore(player)
    }))
    .sort((left, right) => right.score - left.score || right.player.money - left.player.money);
}

export function areAllPlayersFinished(state: GameState): boolean {
  return state.players.every((player) => player.reachedGoal);
}
