import type { GameState } from '../domain/types';

function isGameStateLike(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.version === 'number' &&
    typeof candidate.round === 'number' &&
    typeof candidate.maxRounds === 'number' &&
    Array.isArray(candidate.players) &&
    Array.isArray(candidate.history) &&
    typeof candidate.currentPlayerIndex === 'number' &&
    typeof candidate.phase === 'string' &&
    typeof candidate.message === 'string' &&
    typeof candidate.board === 'object' &&
    candidate.board !== null
  );
}

export function serializeGameState(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function deserializeGameState(serializedState: string): GameState {
  const parsed = JSON.parse(serializedState);

  if (!isGameStateLike(parsed)) {
    throw new Error('JSON invalido para este jogo.');
  }

  return parsed;
}
