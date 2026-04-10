import { get, writable } from 'svelte/store';
import { choosePath, resetGame, resolveChoice, takeTurn } from '../domain/actions';
import { DEFAULT_PLAYER_COUNT } from '../domain/setup';
import { deserializeGameState, serializeGameState } from '../services/serializer';
import { hasStoredGame, loadGameState, saveGameState } from '../services/storage';
import type { GameState, PlayerSetupConfig } from '../domain/types';

function createGameStore() {
  const initialState = loadGameState() ?? resetGame(DEFAULT_PLAYER_COUNT);
  const store = writable<GameState>(initialState);
  const { subscribe, set, update } = store;

  function persist(nextState: GameState): GameState {
    saveGameState(nextState);
    return nextState;
  }

  return {
    subscribe,
    takeTurn() {
      update((state) => persist(takeTurn(state)));
    },
    choosePath(optionId: string) {
      update((state) => persist(choosePath(state, optionId)));
    },
    resolveChoice(optionId: string) {
      update((state) => persist(resolveChoice(state, optionId)));
    },
    save() {
      saveGameState(get(store));
    },
    load(): boolean {
      const savedState = loadGameState();

      if (!savedState) {
        return false;
      }

      set(savedState);
      return true;
    },
    reset(playerCount = DEFAULT_PLAYER_COUNT, playerSetup: PlayerSetupConfig[] = []) {
      const nextState = resetGame(playerCount, playerSetup);
      set(nextState);
      saveGameState(nextState);
    },
    exportJson(): string {
      return serializeGameState(get(store));
    },
    importJson(serializedState: string) {
      const nextState = deserializeGameState(serializedState);
      set(nextState);
      saveGameState(nextState);
    },
    hasSavedGame(): boolean {
      return hasStoredGame();
    }
  };
}

export const gameStore = createGameStore();
