<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  type SetupDraft = {
    name: string;
    dream: string;
    mascot: string;
    color?: string;
  };

  export let open = false;
  export let canContinueSaved = false;
  export let canClose = false;
  export let playerCount = 2;
  export let drafts: SetupDraft[] = [];
  export let dreamOptions: string[] = [];
  export let mascotOptions: string[] = [];

  const dispatch = createEventDispatcher<{
    close: void;
    continue: void;
    start: void;
    playercountchange: number;
    playerchange: {
      index: number;
      field: 'name' | 'dream' | 'mascot';
      value: string;
    };
  }>();

  function updateField(index: number, field: 'name' | 'dream' | 'mascot', value: string) {
    dispatch('playerchange', { index, field, value });
  }

  function handleNameInput(index: number, event: Event) {
    updateField(index, 'name', (event.currentTarget as HTMLInputElement).value);
  }

  function handleSelectChange(index: number, field: 'dream' | 'mascot', event: Event) {
    updateField(index, field, (event.currentTarget as HTMLSelectElement).value);
  }

  function mascotToken(mascot: string): string {
    return mascot
      .split(' ')
      .slice(0, 2)
      .map((chunk) => chunk[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);
  }
</script>

{#if open}
  <div class="setup-overlay" role="dialog" aria-modal="true" aria-labelledby="setup-title">
    <div class="setup-panel">
      {#if canClose}
        <button class="setup-close" type="button" on:click={() => dispatch('close')} aria-label="Fechar">
          Fechar
        </button>
      {/if}

      <div class="setup-hero">
        <span class="setup-kicker">Nova aventura</span>
        <h2 id="setup-title">Vamos montar a turma do tabuleiro</h2>
        <p>
          Escolha quem vai jogar, qual sonho cada crianca quer realizar e qual mascote vai acompanhar
          essa jornada.
        </p>
      </div>

      {#if canContinueSaved}
        <div class="setup-resume">
          <div>
            <strong>Ja existe uma partida salva neste navegador.</strong>
            <p>Voce pode continuar de onde parou ou criar uma aventura novinha.</p>
          </div>

          <button type="button" class="resume-button" on:click={() => dispatch('continue')}>
            Continuar partida salva
          </button>
        </div>
      {/if}

      <div class="setup-count">
        <span>Quantos jogadores vao brincar?</span>
        <div class="setup-count__buttons">
          {#each [2, 3, 4] as option}
            <button
              type="button"
              class:selected={option === playerCount}
              on:click={() => dispatch('playercountchange', option)}
            >
              {option} jogadores
            </button>
          {/each}
        </div>
      </div>

      <div class="setup-grid">
        {#each drafts as draft, index}
          <article class="setup-player" style={`--player-color: ${draft.color ?? '#ff7b54'}`}>
            <div class="setup-player__header">
              <div class="setup-player__badge">{mascotToken(draft.mascot)}</div>
              <div>
                <strong>Jogador {index + 1}</strong>
                <p>Cor do peao pronta para o tabuleiro.</p>
              </div>
            </div>

            <label>
              <span>Nome</span>
              <input
                type="text"
                maxlength="18"
                value={draft.name}
                placeholder="Digite o nome"
                on:input={(event) => handleNameInput(index, event)}
              />
            </label>

            <label>
              <span>Sonho</span>
              <select
                value={draft.dream}
                on:change={(event) => handleSelectChange(index, 'dream', event)}
              >
                {#each dreamOptions as dream}
                  <option value={dream}>{dream}</option>
                {/each}
              </select>
            </label>

            <label>
              <span>Mascote</span>
              <select
                value={draft.mascot}
                on:change={(event) => handleSelectChange(index, 'mascot', event)}
              >
                {#each mascotOptions as mascot}
                  <option value={mascot}>{mascot}</option>
                {/each}
              </select>
            </label>
          </article>
        {/each}
      </div>

      <button type="button" class="start-button" on:click={() => dispatch('start')}>
        Comecar aventura
      </button>
    </div>
  </div>
{/if}

<style>
  .setup-overlay {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: grid;
    place-items: center;
    padding: 1rem;
    background:
      radial-gradient(circle at top, rgba(255, 250, 231, 0.92), rgba(255, 234, 192, 0.86)),
      rgba(84, 44, 14, 0.2);
    backdrop-filter: blur(10px);
  }

  .setup-panel {
    position: relative;
    width: min(1100px, 100%);
    max-height: min(92vh, 980px);
    overflow: auto;
    padding: 1.5rem;
    border: 3px solid rgba(237, 145, 73, 0.32);
    border-radius: 34px;
    background:
      radial-gradient(circle at top left, rgba(255, 252, 232, 0.96), rgba(255, 242, 204, 0.94)),
      #fff7de;
    box-shadow:
      0 26px 70px rgba(133, 74, 22, 0.22),
      inset 0 0 0 1px rgba(255, 255, 255, 0.6);
  }

  .setup-close,
  .resume-button,
  .setup-count__buttons button,
  .start-button {
    border: 0;
    cursor: pointer;
    font: inherit;
  }

  .setup-close {
    position: absolute;
    top: 1.15rem;
    right: 1.15rem;
    padding: 0.55rem 0.9rem;
    border-radius: 999px;
    color: #69411f;
    background: rgba(255, 255, 255, 0.72);
  }

  .setup-hero h2,
  .setup-player strong {
    margin: 0;
    font-family: 'Trebuchet MS', 'Segoe UI Rounded', sans-serif;
  }

  .setup-hero {
    max-width: 48rem;
  }

  .setup-kicker {
    display: inline-flex;
    padding: 0.35rem 0.8rem;
    border-radius: 999px;
    color: #8a4b11;
    background: rgba(255, 198, 92, 0.3);
    font-size: 0.8rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .setup-hero h2 {
    margin-top: 0.85rem;
    font-size: clamp(2rem, 4vw, 3.6rem);
    line-height: 0.95;
    color: #9e3f0f;
  }

  .setup-hero p,
  .setup-player p,
  .setup-resume p {
    margin: 0.45rem 0 0;
    color: #68492d;
  }

  .setup-resume {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-top: 1.35rem;
    padding: 1rem 1.2rem;
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.62);
    box-shadow: inset 0 0 0 1px rgba(235, 161, 87, 0.2);
  }

  .resume-button {
    padding: 0.9rem 1.2rem;
    border-radius: 18px;
    font-weight: 800;
    color: #fff8f2;
    background: linear-gradient(135deg, #ff8b41, #ff5a36);
    box-shadow: 0 14px 22px rgba(255, 106, 64, 0.22);
  }

  .setup-count {
    margin-top: 1.5rem;
  }

  .setup-count span,
  .setup-player label span {
    display: block;
    margin-bottom: 0.55rem;
    color: #8a5827;
    font-size: 0.9rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .setup-count__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .setup-count__buttons button {
    padding: 0.9rem 1.2rem;
    border-radius: 18px;
    color: #6f4825;
    background: rgba(255, 255, 255, 0.76);
    box-shadow: inset 0 0 0 1px rgba(218, 154, 79, 0.16);
    transition:
      transform 140ms ease,
      box-shadow 140ms ease,
      background 140ms ease;
  }

  .setup-count__buttons button.selected {
    color: #fff9f2;
    background: linear-gradient(135deg, #ff9951, #ff6e3a);
    box-shadow: 0 16px 28px rgba(255, 126, 58, 0.22);
    transform: translateY(-1px);
  }

  .setup-grid {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    margin-top: 1.5rem;
  }

  .setup-player {
    padding: 1rem;
    border: 2px solid rgba(255, 255, 255, 0.58);
    border-radius: 28px;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.76), rgba(255, 249, 234, 0.9)),
      rgba(255, 255, 255, 0.88);
    box-shadow:
      0 22px 34px rgba(150, 91, 34, 0.12),
      inset 0 0 0 1px rgba(241, 173, 95, 0.12);
  }

  .setup-player__header {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    margin-bottom: 1rem;
  }

  .setup-player__badge {
    display: grid;
    place-items: center;
    width: 3rem;
    aspect-ratio: 1;
    border-radius: 20px;
    color: #fff9f0;
    font-weight: 900;
    background: linear-gradient(135deg, var(--player-color), #ffb15d);
    box-shadow: 0 10px 20px rgba(138, 72, 22, 0.18);
  }

  .setup-player label {
    display: grid;
    gap: 0.2rem;
    margin-top: 0.8rem;
  }

  .setup-player input,
  .setup-player select {
    width: 100%;
    min-height: 3rem;
    padding: 0.8rem 0.95rem;
    border: 2px solid rgba(233, 166, 87, 0.22);
    border-radius: 18px;
    color: #583719;
    background: rgba(255, 255, 255, 0.84);
    font: inherit;
  }

  .start-button {
    width: 100%;
    margin-top: 1.4rem;
    padding: 1rem 1.4rem;
    border-radius: 24px;
    font-size: 1.08rem;
    font-weight: 900;
    color: #fff8ef;
    background: linear-gradient(135deg, #ff7a42, #ff4e4e);
    box-shadow: 0 20px 38px rgba(255, 94, 78, 0.26);
  }

  @media (max-width: 720px) {
    .setup-panel {
      padding: 1.15rem;
      border-radius: 28px;
    }

    .setup-resume {
      flex-direction: column;
      align-items: flex-start;
    }

    .setup-close {
      position: static;
      margin-bottom: 0.8rem;
    }
  }
</style>
