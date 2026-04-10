import type { GameState } from '../domain/types';
import { deserializeGameState, serializeGameState } from './serializer';

export const STORAGE_KEY = 'boardgame-prototype-state';

export function saveGameState(state: GameState, key = STORAGE_KEY): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(key, serializeGameState(state));
}

export function loadGameState(key = STORAGE_KEY): GameState | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const serializedState = window.localStorage.getItem(key);

  if (!serializedState) {
    return null;
  }

  try {
    return deserializeGameState(serializedState);
  } catch {
    return null;
  }
}

export function hasStoredGame(key = STORAGE_KEY): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  return window.localStorage.getItem(key) !== null;
}
