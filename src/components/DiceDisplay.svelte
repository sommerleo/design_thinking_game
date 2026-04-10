<script lang="ts">
  import { onDestroy } from 'svelte';

  export let value: number | null = null;
  export let rolling = false;

  const pipMap: Record<number, string[]> = {
    1: ['center'],
    2: ['top-left', 'bottom-right'],
    3: ['top-left', 'center', 'bottom-right'],
    4: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
    5: ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'],
    6: ['top-left', 'middle-left', 'bottom-left', 'top-right', 'middle-right', 'bottom-right']
  };
  const positions = [
    'top-left',
    'top-center',
    'top-right',
    'middle-left',
    'center',
    'middle-right',
    'bottom-left',
    'bottom-center',
    'bottom-right'
  ];

  let displayedValue = value ?? 1;
  let rollTimer: ReturnType<typeof setInterval> | null = null;

  function randomizeFace() {
    displayedValue = Math.floor(Math.random() * 6) + 1;
  }

  function stopTimer() {
    if (rollTimer !== null) {
      clearInterval(rollTimer);
      rollTimer = null;
    }
  }

  onDestroy(() => {
    stopTimer();
  });

  $: if (rolling) {
    if (rollTimer === null) {
      randomizeFace();
      rollTimer = setInterval(() => {
        randomizeFace();
      }, 90);
    }
  } else {
    stopTimer();
    displayedValue = value ?? 1;
  }

  $: activePips = pipMap[displayedValue];
  $: isPlaceholder = value === null && !rolling;
</script>

<div class:dice-rolling={rolling} class:dice-placeholder={isPlaceholder} class="dice-display">
  <div
    class="dice-face"
    role="img"
    aria-label={isPlaceholder ? 'Dado aguardando jogada' : `Dado mostrando ${displayedValue}`}
  >
    {#each positions as position (position)}
      <span class:active={activePips.includes(position)} class="pip"></span>
    {/each}
  </div>

  <span class="dice-value">{rolling ? '...' : value ?? '-'}</span>
</div>

<style>
  .dice-display {
    display: grid;
    gap: 0.6rem;
    justify-items: center;
  }

  .dice-face {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.4rem;
    width: 5.7rem;
    aspect-ratio: 1;
    padding: 0.8rem;
    border-radius: 1.35rem;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background:
      radial-gradient(circle at top left, rgba(255, 255, 255, 0.38), transparent 28%),
      linear-gradient(180deg, #ffffff 0%, #edf3f7 100%);
    box-shadow:
      inset 0 -8px 16px rgba(10, 20, 30, 0.16),
      0 18px 35px rgba(0, 0, 0, 0.28);
    transform: rotateX(14deg) rotateY(-18deg);
    transform-style: preserve-3d;
  }

  .dice-rolling .dice-face {
    animation:
      dice-spin 0.72s linear infinite,
      dice-bounce 0.6s ease-in-out infinite;
  }

  .pip {
    width: 0.78rem;
    height: 0.78rem;
    align-self: center;
    justify-self: center;
    border-radius: 50%;
    background: rgba(8, 19, 28, 0.12);
    box-shadow: inset 0 0 0 1px rgba(8, 19, 28, 0.05);
    transition:
      transform 120ms ease,
      opacity 120ms ease,
      background 120ms ease;
  }

  .pip.active {
    background: linear-gradient(180deg, #183747 0%, #09141d 100%);
    box-shadow:
      inset 0 2px 4px rgba(255, 255, 255, 0.18),
      0 2px 3px rgba(0, 0, 0, 0.2);
    transform: scale(1.04);
  }

  .dice-placeholder .pip.active {
    opacity: 0.28;
  }

  .dice-value {
    min-width: 2.3rem;
    padding: 0.2rem 0.7rem;
    border-radius: 999px;
    text-align: center;
    font-size: 0.85rem;
    font-weight: 700;
    color: #e5f2ee;
    background: rgba(255, 255, 255, 0.08);
  }

  @keyframes dice-spin {
    0% {
      transform: rotateX(10deg) rotateY(-12deg) rotateZ(0deg);
    }

    50% {
      transform: rotateX(220deg) rotateY(160deg) rotateZ(120deg);
    }

    100% {
      transform: rotateX(400deg) rotateY(320deg) rotateZ(240deg);
    }
  }

  @keyframes dice-bounce {
    0%,
    100% {
      translate: 0 0;
    }

    50% {
      translate: 0 -0.22rem;
    }
  }
</style>
