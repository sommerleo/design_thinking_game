<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import DiceDisplay from './DiceDisplay.svelte';
  import type { ChoiceOption, PathOption } from '../domain/types';

  export let hasSavedGame = false;
  export let jsonValue = '';
  export let importError = '';
  export let zoom = 1;
  export let round = 1;
  export let maxRounds = 20;
  export let currentPlayerLabel = '';
  export let currentPlayerDream = '';
  export let currentPlayerMascot = '';
  export let phaseLabel = '';
  export let objectiveLabel = '';
  export let currentPlayerColor = '#f4d77d';
  export let canRoll = true;
  export let isRolling = false;
  export let gameOver = false;
  export let lastRoll: number | null = null;
  export let pendingPathOptions: PathOption[] = [];
  export let pendingChoiceOptions: ChoiceOption[] = [];
  export let disabledChoiceIds: string[] = [];

  const dispatch = createEventDispatcher<{
    roll: void;
    save: void;
    load: void;
    reset: void;
    opensetup: void;
    exportjson: void;
    importjson: void;
    jsonchange: string;
    zoomin: void;
    zoomout: void;
    zoomreset: void;
    choosepath: string;
    choosechoice: string;
  }>();

  function updateJson(event: Event) {
    dispatch('jsonchange', (event.currentTarget as HTMLTextAreaElement).value);
  }

  function choiceDisabled(optionId: string): boolean {
    return disabledChoiceIds.includes(optionId);
  }

  function mascotToken(label: string): string {
    return label
      .split(' ')
      .slice(0, 2)
      .map((chunk) => chunk[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);
  }

  $: rollButtonLabel = gameOver ? 'A aventura terminou' : isRolling ? 'Rolando...' : 'Jogar o dado';
  $: actionHint = pendingPathOptions.length > 0
    ? 'Chegou a hora de escolher para onde a trilha vai seguir.'
    : pendingChoiceOptions.length > 0
      ? 'Essa parada pede uma decisao entre agora e depois.'
      : gameOver
        ? 'Confira quem chegou mais longe e monte outra aventura.'
        : objectiveLabel;
</script>

<section class="turn-dock" style={`--current-player-color: ${currentPlayerColor}`}>
  <div class="turn-dock__hero">
    <div class="turn-dock__seal">{mascotToken(currentPlayerMascot)}</div>

    <div class="turn-dock__copy">
      <span class="turn-dock__eyebrow">Rodada {round}/{maxRounds} | {phaseLabel}</span>
      <h2>{currentPlayerLabel}</h2>
      <p>{actionHint}</p>
      <strong>Sonho da vez: {currentPlayerDream}</strong>
    </div>
  </div>

  <div class="turn-dock__action">
    <DiceDisplay value={lastRoll} rolling={isRolling} />

    <button type="button" class="turn-dock__button" on:click={() => dispatch('roll')} disabled={!canRoll}>
      {rollButtonLabel}
    </button>
  </div>

  {#if pendingPathOptions.length > 0}
    <div class="choice-stage choice-stage--path">
      <span>Escolha a trilha</span>
      {#each pendingPathOptions as option (option.id)}
        <button type="button" class="choice-stage__button" on:click={() => dispatch('choosepath', option.id)}>
          <strong>{option.label}</strong>
          <small>{option.description}</small>
        </button>
      {/each}
    </div>
  {/if}

  {#if pendingChoiceOptions.length > 0}
    <div class="choice-stage choice-stage--choice">
      <span>Parada especial</span>
      {#each pendingChoiceOptions as option (option.id)}
        <button
          type="button"
          class="choice-stage__button"
          on:click={() => dispatch('choosechoice', option.id)}
          disabled={choiceDisabled(option.id)}
        >
          <strong>{option.label}</strong>
          <small>{option.description}</small>
        </button>
      {/each}
    </div>
  {/if}

  <div class="dock-tools">
    <div class="zoom-strip">
      <span>Zoom do mapa</span>

      <div class="zoom-strip__buttons">
        <button type="button" class="ghost" on:click={() => dispatch('zoomout')}>-</button>
        <strong>{Math.round(zoom * 100)}%</strong>
        <button type="button" class="ghost" on:click={() => dispatch('zoomin')}>+</button>
        <button type="button" class="ghost" on:click={() => dispatch('zoomreset')}>100%</button>
      </div>
    </div>

    <details class="backpack-tools">
      <summary>Mochila do jogo</summary>

      <div class="backpack-tools__content">
        <div class="backpack-tools__actions">
          <button type="button" class="ghost" on:click={() => dispatch('save')}>Salvar</button>
          <button type="button" class="ghost" on:click={() => dispatch('load')} disabled={!hasSavedGame}>
            Carregar
          </button>
          <button type="button" class="ghost" on:click={() => dispatch('opensetup')}>Nova aventura</button>
          <button type="button" class="ghost" on:click={() => dispatch('reset')}>Reiniciar turma</button>
          <button type="button" class="ghost" on:click={() => dispatch('exportjson')}>Exportar JSON</button>
        </div>

        <label class="json-editor">
          <span>Area tecnica para importar estado</span>
          <textarea
            rows="6"
            placeholder="Cole aqui um JSON exportado para restaurar uma partida."
            value={jsonValue}
            on:input={updateJson}
          />
        </label>

        <button type="button" class="ghost backpack-tools__import" on:click={() => dispatch('importjson')} disabled={!jsonValue.trim()}>
          Importar JSON
        </button>
      </div>
    </details>
  </div>

  {#if importError}
    <p class="error-text">{importError}</p>
  {/if}
</section>
