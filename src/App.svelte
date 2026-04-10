<script lang="ts">
  import { onDestroy } from 'svelte';
  import { get } from 'svelte/store';
  import BoardCanvas from './components/BoardCanvas.svelte';
  import SetupOverlay from './components/SetupOverlay.svelte';
  import StatusPanel from './components/StatusPanel.svelte';
  import Toolbar from './components/Toolbar.svelte';
  import { DREAM_OPTIONS, MASCOT_OPTIONS, PLAYER_TEMPLATES } from './domain/setup';
  import { getCellById, getChoiceOptionAvailability, getSortedScores } from './domain/rules';
  import type { BoardCell, ChoiceOption, PathOption, PlayerSetupConfig, PlayerState } from './domain/types';
  import { gameStore } from './stores/game';
  import { uiStore } from './stores/ui';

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

  type PlayerProfileLike = {
    id?: string;
    name?: string;
    dream?: string;
    mascot?: string;
    color?: string;
  };

  function playerTemplate(index: number, playerId?: string) {
    return PLAYER_TEMPLATES.find((entry) => entry.id === playerId) ?? PLAYER_TEMPLATES[index] ?? PLAYER_TEMPLATES[0];
  }

  function readText(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
  }

  function resolvePlayerName(profile: PlayerProfileLike | undefined, index: number): string {
    const fallback = playerTemplate(index, profile?.id).name;
    return readText(profile?.name) || fallback;
  }

  function resolvePlayerDream(profile: PlayerProfileLike | undefined, index: number): string {
    const fallback = playerTemplate(index, profile?.id).dream;
    return readText(profile?.dream) || fallback;
  }

  function resolvePlayerMascot(profile: PlayerProfileLike | undefined, index: number): string {
    const fallback = playerTemplate(index, profile?.id).mascot;
    return readText(profile?.mascot) || fallback;
  }

  function resolvePlayerColor(profile: PlayerProfileLike | undefined, index: number): string {
    return readText(profile?.color) || playerTemplate(index, profile?.id).color;
  }

  function buildSetupDrafts(count: number, profiles: PlayerProfileLike[] = []): PlayerSetupConfig[] {
    return Array.from({ length: count }, (_, index) => {
      const profile = profiles[index];

      return {
        name: resolvePlayerName(profile, index),
        dream: resolvePlayerDream(profile, index),
        mascot: resolvePlayerMascot(profile, index),
        color: resolvePlayerColor(profile, index)
      };
    });
  }

  function mascotToken(label: string): string {
    return label
      .split(' ')
      .slice(0, 2)
      .map((chunk) => chunk[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);
  }

  function formatCurrency(value: number): string {
    const prefix = value < 0 ? '-R$' : 'R$';
    return `${prefix}${Math.abs(value)}`;
  }

  function formatCellLabel(cell: BoardCell | null): string {
    if (!cell) {
      return 'Casa misteriosa';
    }

    return `${cell.label} [${cell.type}]`;
  }

  function randomRollValue(): number {
    return Math.floor(Math.random() * 6) + 1;
  }

  let jsonDraft = '';
  let importError = '';
  let canLoadSaved = gameStore.hasSavedGame();
  let setupPlayerCount = get(gameStore).players.length;
  let setupDrafts = buildSetupDrafts(setupPlayerCount, get(gameStore).players);
  let showSetup = !canLoadSaved;
  let setupCanClose = canLoadSaved;
  let setupCanContinue = false;
  let isRolling = false;
  let displayedRoll = get(gameStore).lastRoll;
  let rollInterval: ReturnType<typeof setInterval> | null = null;
  let rollTimeout: ReturnType<typeof setTimeout> | null = null;
  let rollSequence = 0;

  function syncSetupFromPlayers(players: PlayerState[]) {
    setupPlayerCount = players.length;
    setupDrafts = buildSetupDrafts(players.length, players);
  }

  function clearTransientMessages() {
    if (importError) {
      importError = '';
    }
  }

  function stopRollAnimation() {
    if (rollInterval !== null) {
      clearInterval(rollInterval);
      rollInterval = null;
    }

    if (rollTimeout !== null) {
      clearTimeout(rollTimeout);
      rollTimeout = null;
    }
  }

  function syncDisplayedRoll() {
    displayedRoll = get(gameStore).lastRoll;
  }

  function resetRollPresentation() {
    rollSequence += 1;
    stopRollAnimation();
    isRolling = false;
    syncDisplayedRoll();
  }

  function markSaveAvailable() {
    canLoadSaved = true;
    clearTransientMessages();
  }

  async function handleRoll() {
    if (isRolling || !canRoll) {
      return;
    }

    const rollTicket = rollSequence + 1;
    rollSequence = rollTicket;
    clearTransientMessages();
    isRolling = true;
    displayedRoll = randomRollValue();
    stopRollAnimation();
    rollInterval = setInterval(() => {
      displayedRoll = randomRollValue();
    }, 90);

    await new Promise<void>((resolve) => {
      rollTimeout = setTimeout(resolve, 1050);
    });

    if (rollTicket !== rollSequence) {
      return;
    }

    stopRollAnimation();
    gameStore.takeTurn();
    syncDisplayedRoll();
    markSaveAvailable();
    isRolling = false;
  }

  function handleChoosePath(optionId: string) {
    gameStore.choosePath(optionId);
    syncDisplayedRoll();
    markSaveAvailable();
  }

  function handleChooseChoice(optionId: string) {
    gameStore.resolveChoice(optionId);
    syncDisplayedRoll();
    markSaveAvailable();
  }

  function handleSave() {
    gameStore.save();
    markSaveAvailable();
  }

  function handleLoad() {
    resetRollPresentation();

    const loaded = gameStore.load();
    importError = loaded ? '' : 'Nenhum save local foi encontrado neste navegador.';
    canLoadSaved = gameStore.hasSavedGame();
    syncDisplayedRoll();

    if (loaded) {
      syncSetupFromPlayers(get(gameStore).players);
      showSetup = false;
    }
  }

  function handleQuickRestart() {
    resetRollPresentation();
    gameStore.reset(setupPlayerCount, buildSetupDrafts($gameStore.players.length, $gameStore.players));
    uiStore.reset();
    canLoadSaved = true;
    importError = '';
    jsonDraft = '';
    showSetup = false;
    syncDisplayedRoll();
  }

  function handleOpenSetup() {
    syncSetupFromPlayers($gameStore.players);
    setupCanClose = true;
    setupCanContinue = false;
    showSetup = true;
  }

  function handleCloseSetup() {
    showSetup = false;
  }

  function handleContinueSaved() {
    showSetup = false;
  }

  function handleSetupCountChange(count: number) {
    setupPlayerCount = count;
    setupDrafts = buildSetupDrafts(count, setupDrafts);
  }

  function handleSetupCountEvent(event: CustomEvent<number>) {
    handleSetupCountChange(event.detail);
  }

  function handleSetupPlayerChange(event: CustomEvent<{ index: number; field: 'name' | 'dream' | 'mascot'; value: string }>) {
    const { index, field, value } = event.detail;
    setupDrafts = setupDrafts.map((draft, draftIndex) =>
      draftIndex === index
        ? {
            ...draft,
            [field]: value
          }
        : draft
    );
  }

  function handleStartAdventure() {
    resetRollPresentation();
    gameStore.reset(setupPlayerCount, setupDrafts);
    uiStore.reset();
    canLoadSaved = true;
    jsonDraft = '';
    importError = '';
    showSetup = false;
    syncDisplayedRoll();
  }

  function handleExport() {
    jsonDraft = gameStore.exportJson();
    importError = '';
  }

  function handleImport() {
    resetRollPresentation();

    try {
      gameStore.importJson(jsonDraft);
      syncSetupFromPlayers(get(gameStore).players);
      canLoadSaved = true;
      importError = '';
      showSetup = false;
      syncDisplayedRoll();
    } catch (error) {
      importError = error instanceof Error ? error.message : 'Falha ao importar o JSON informado.';
    }
  }

  function handleJsonChange(value: string) {
    jsonDraft = value;
    clearTransientMessages();
  }

  onDestroy(() => {
    stopRollAnimation();
  });

  $: if (!isRolling && $gameStore.lastRoll !== displayedRoll) {
    displayedRoll = $gameStore.lastRoll;
  }

  $: currentPlayer = $gameStore.players[$gameStore.currentPlayerIndex] ?? null;
  $: currentPlayerIndex = currentPlayer ? $gameStore.players.findIndex((player) => player.id === currentPlayer.id) : 0;
  $: currentPlayerColor = currentPlayer?.color ?? playerTemplate(0).color;
  $: currentPlayerLabel = currentPlayer ? resolvePlayerName(currentPlayer, currentPlayerIndex) : 'Turma do tabuleiro';
  $: currentPlayerDream = currentPlayer ? resolvePlayerDream(currentPlayer, currentPlayerIndex) : 'Grande sonho';
  $: currentPlayerMascot = currentPlayer ? resolvePlayerMascot(currentPlayer, currentPlayerIndex) : 'Mascote';
  $: hoveredCell = $gameStore.board.cells.find((cell) => cell.id === $uiStore.hoveredCellId) ?? null;
  $: goalCell = getCellById($gameStore.board, $gameStore.board.goalCellId);
  $: goalProgress = goalCell?.progress ?? 1;
  $: goalCostLabel = goalCell?.dreamCost ? formatCurrency(goalCell.dreamCost) : 'R$0';
  $: lastHistoryItem = $gameStore.history.length > 0 ? $gameStore.history[$gameStore.history.length - 1] : null;
  $: ranking = getSortedScores($gameStore);
  $: pendingPathOptions =
    $gameStore.pendingDecision?.type === 'path' ? ($gameStore.pendingDecision.options as PathOption[]) : [];
  $: pendingChoiceOptions =
    $gameStore.pendingDecision?.type === 'choice' ? ($gameStore.pendingDecision.options as ChoiceOption[]) : [];
  $: decisionPlayer =
    $gameStore.pendingDecision
      ? $gameStore.players.find((player) => player.id === $gameStore.pendingDecision?.playerId) ?? null
      : null;
  $: disabledChoiceIds = pendingChoiceOptions
    .filter((option) => decisionPlayer && !getChoiceOptionAvailability(decisionPlayer, option))
    .map((option) => option.id);
  $: phaseLabel =
    $gameStore.phase === 'ready'
      ? 'Hora de rolar'
      : $gameStore.phase === 'awaiting_path'
        ? 'Escolha a trilha'
        : $gameStore.phase === 'awaiting_choice'
          ? 'Decisao surpresa'
          : 'Fim da aventura';
  $: objectiveLabel = $gameStore.pendingDecision
    ? 'Escolha com calma o proximo passo da jornada.'
    : currentPlayer
      ? `${currentPlayerLabel} esta juntando ${goalCostLabel} para conquistar ${currentPlayerDream}.`
      : $gameStore.message;
  $: hoveredCellLabel = hoveredCell
    ? `${hoveredCell.label}: ${hoveredCell.description}`
    : 'Passe o mouse por uma casa para conhecer a trilha.';
  $: lastEventLabel = lastHistoryItem?.text ?? 'A aventura acabou de comecar.';
  $: winnerLabel =
    ranking.length > 0
      ? `${resolvePlayerName(ranking[0].player, 0)} lidera com ${ranking[0].score} pontos`
      : 'Ainda sem lider';
  $: playerCards = $gameStore.players.map((player, index): PlayerCard => {
    const cell = getCellById($gameStore.board, player.positionCellId);
    const progressPercent = Math.min(100, Math.round((((cell?.progress ?? 0) + 0.0001) / goalProgress) * 100));
    const score = ranking.find((item) => item.player.id === player.id)?.score ?? 0;
    const dream = resolvePlayerDream(player, index);
    const mascot = resolvePlayerMascot(player, index);

    return {
      id: player.id,
      name: resolvePlayerName(player, index),
      color: resolvePlayerColor(player, index),
      dream,
      mascot,
      mascotToken: mascotToken(mascot),
      moneyLabel: formatCurrency(player.money),
      moneyValue: player.money,
      positionLabel: formatCellLabel(cell),
      progressLabel: `${progressPercent}% da trilha`,
      progressPercent,
      statusLabel: player.reachedGoal
        ? 'Sonho realizado'
        : player.skipTurns > 0
          ? `Pausa de ${player.skipTurns} rodada(s)`
          : player.investments.length > 0
            ? `${player.investments.length} investimento(s) correndo`
            : 'Pronto para brincar',
      skipTurns: player.skipTurns,
      investmentCount: player.investments.length,
      reachedGoal: player.reachedGoal,
      scoreLabel: `${score} pts`,
      isCurrent: player.id === currentPlayer?.id
    };
  });
  $: recentHistory = $gameStore.history.slice(-4).reverse().map((item) => item.text);
  $: canRoll = $gameStore.phase === 'ready' && !isRolling;
</script>

<svelte:head>
  <title>Trilha Financeira</title>
  <meta
    name="description"
    content="Jogo de tabuleiro educativo sobre decisoes financeiras, feito com Svelte, TypeScript e Konva."
  />
</svelte:head>

<main class="playroom-shell">
  <div class="playroom-spark spark-one" aria-hidden="true"></div>
  <div class="playroom-spark spark-two" aria-hidden="true"></div>
  <div class="playroom-spark spark-three" aria-hidden="true"></div>

  <section class="playroom-stage">
    <div class="playroom-board">
      <BoardCanvas
        gameState={$gameStore}
        uiState={$uiStore}
        onHoverCell={(cellId) => uiStore.setHoveredCell(cellId)}
      />
    </div>

    <aside class="playroom-sidebar">
      <StatusPanel
        hoveredCellLabel={hoveredCellLabel}
        message={$gameStore.message}
        objectiveLabel={objectiveLabel}
        lastEventLabel={lastEventLabel}
        winnerLabel={winnerLabel}
        {playerCards}
        {recentHistory}
      />

      <Toolbar
        hasSavedGame={canLoadSaved}
        jsonValue={jsonDraft}
        importError={importError}
        zoom={$uiStore.zoom}
        round={$gameStore.round}
        maxRounds={$gameStore.maxRounds}
        currentPlayerLabel={currentPlayerLabel}
        currentPlayerDream={currentPlayerDream}
        currentPlayerMascot={currentPlayerMascot}
        {phaseLabel}
        {objectiveLabel}
        {canRoll}
        currentPlayerColor={currentPlayerColor}
        isRolling={isRolling}
        gameOver={$gameStore.phase === 'game_over'}
        lastRoll={displayedRoll}
        {pendingPathOptions}
        {pendingChoiceOptions}
        {disabledChoiceIds}
        on:roll={handleRoll}
        on:save={handleSave}
        on:load={handleLoad}
        on:reset={handleQuickRestart}
        on:opensetup={handleOpenSetup}
        on:exportjson={handleExport}
        on:importjson={handleImport}
        on:jsonchange={(event) => handleJsonChange(event.detail)}
        on:zoomin={() => uiStore.zoomIn()}
        on:zoomout={() => uiStore.zoomOut()}
        on:zoomreset={() => uiStore.resetZoom()}
        on:choosepath={(event) => handleChoosePath(event.detail)}
        on:choosechoice={(event) => handleChooseChoice(event.detail)}
      />
    </aside>
  </section>

  <SetupOverlay
    open={showSetup}
    canContinueSaved={setupCanContinue}
    canClose={setupCanClose}
    playerCount={setupPlayerCount}
    drafts={setupDrafts}
    dreamOptions={DREAM_OPTIONS}
    mascotOptions={MASCOT_OPTIONS}
    on:close={handleCloseSetup}
    on:continue={handleContinueSaved}
    on:start={handleStartAdventure}
    on:playercountchange={handleSetupCountEvent}
    on:playerchange={handleSetupPlayerChange}
  />
</main>
