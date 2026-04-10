<script lang="ts">
  type PlayerCard = {
    id: string;
    name: string;
    color: string;
    dream: string;
    mascot: string;
    mascotToken: string;
    moneyLabel: string;
    moneyValue: number;
    positionLabel: string;
    progressLabel: string;
    progressPercent: number;
    statusLabel: string;
    skipTurns: number;
    investmentCount: number;
    reachedGoal: boolean;
    scoreLabel: string;
    isCurrent: boolean;
  };

  export let hoveredCellLabel = '';
  export let message = '';
  export let objectiveLabel = '';
  export let lastEventLabel = '';
  export let winnerLabel = '';
  export let playerCards: PlayerCard[] = [];
  export let recentHistory: string[] = [];
</script>

<section class="storybook-panel">
  <div class="story-bubble">
    <span>Narrador da rodada</span>
    <strong>{message}</strong>
    <p>{objectiveLabel}</p>
  </div>

  <div class="story-tags">
    <div class="story-tag">
      <span>Casa em foco</span>
      <strong>{hoveredCellLabel}</strong>
    </div>

    <div class="story-tag">
      <span>Quem lidera</span>
      <strong>{winnerLabel}</strong>
    </div>
  </div>

  <div class="player-parade">
    {#each playerCards as player (player.id)}
      <article
        class:current={player.isCurrent}
        class:finished={player.reachedGoal}
        class="player-parade__item"
        style={`--player-color: ${player.color}`}
      >
        <div class="player-parade__header">
          <div class="player-parade__badge">{player.mascotToken}</div>

          <div class="player-parade__title">
            <strong>{player.name}</strong>
            <p>{player.dream}</p>
          </div>

          <span class="player-parade__score">{player.scoreLabel}</span>
        </div>

        <div class="player-parade__stats">
          <span>Saldo {player.moneyLabel}</span>
          <span>{player.positionLabel}</span>
        </div>

        <div class="player-parade__track" aria-hidden="true">
          <div class="player-parade__fill" style={`width: ${player.progressPercent}%`}></div>
        </div>

        <div class="player-parade__footer">
          <span>{player.progressLabel}</span>
          <span>{player.statusLabel}</span>
        </div>
      </article>
    {/each}
  </div>

  <div class="story-log">
    <span>Livro de bordo</span>
    <strong>{lastEventLabel}</strong>

    {#if recentHistory.length > 0}
      <div class="story-log__items">
        {#each recentHistory as item}
          <p>{item}</p>
        {/each}
      </div>
    {:else}
      <p class="story-log__empty">A historia vai aparecer aqui conforme a turma avanca.</p>
    {/if}
  </div>
</section>
