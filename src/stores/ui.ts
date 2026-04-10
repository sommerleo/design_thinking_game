import { writable } from 'svelte/store';
import type { UiState } from '../domain/types';

const initialState: UiState = {
  hoveredCellId: null,
  zoom: 1
};

function createUiStore() {
  const { subscribe, update, set } = writable<UiState>(initialState);

  return {
    subscribe,
    setHoveredCell(cellId: string | null) {
      update((state) => ({
        ...state,
        hoveredCellId: cellId
      }));
    },
    zoomIn() {
      update((state) => ({
        ...state,
        zoom: Math.min(1.6, Number((state.zoom + 0.1).toFixed(2)))
      }));
    },
    zoomOut() {
      update((state) => ({
        ...state,
        zoom: Math.max(0.7, Number((state.zoom - 0.1).toFixed(2)))
      }));
    },
    resetZoom() {
      update((state) => ({
        ...state,
        zoom: 1
      }));
    },
    reset() {
      set(initialState);
    }
  };
}

export const uiStore = createUiStore();
