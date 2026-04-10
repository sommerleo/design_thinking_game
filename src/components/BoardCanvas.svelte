<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import Konva from 'konva';
  import type { BoardCell, GameState, UiState } from '../domain/types';

  export let gameState: GameState;
  export let uiState: UiState;
  export let onHoverCell: (cellId: string | null) => void;

  const BOARD_PADDING = 72;
  const MIN_STEP = 58;
  const MAX_STEP = 84;
  const FALLBACK_STEP = 72;
  const PAWN_OFFSETS = [
    { x: -14, y: -14 },
    { x: 14, y: -14 },
    { x: -14, y: 14 },
    { x: 14, y: 14 }
  ];

  const typeColors: Record<BoardCell['type'], string> = {
    START: '#ffd35f',
    GOAL: '#ff825d',
    GAIN: '#8ddf79',
    SPEND: '#ff9266',
    RISK: '#ffbf5e',
    CHOICE: '#8fdcf4',
    WORK: '#95a5ff',
    INVEST: '#72dcb6',
    PATH_DECISION: '#d7a8ff'
  };

  const typeMarks: Record<BoardCell['type'], string> = {
    START: 'IN',
    GOAL: 'OK',
    GAIN: '+',
    SPEND: '-',
    RISK: '!',
    CHOICE: '?',
    WORK: 'TR',
    INVEST: 'INV',
    PATH_DECISION: 'ROT'
  };

  const boardLegend: Array<{ label: string; color: string }> = [
    { label: 'Ganho', color: typeColors.GAIN },
    { label: 'Gasto', color: typeColors.SPEND },
    { label: 'Risco', color: typeColors.RISK },
    { label: 'Escolha', color: typeColors.CHOICE },
    { label: 'Trabalho', color: typeColors.WORK },
    { label: 'Investimento', color: typeColors.INVEST }
  ];

  const decorativeSpots = [
    { x: 0.08, y: 0.22, radius: 18, color: 'rgba(147, 220, 114, 0.22)' },
    { x: 0.17, y: 0.66, radius: 26, color: 'rgba(255, 187, 99, 0.22)' },
    { x: 0.28, y: 0.17, radius: 22, color: 'rgba(102, 199, 246, 0.18)' },
    { x: 0.52, y: 0.77, radius: 24, color: 'rgba(255, 109, 109, 0.14)' },
    { x: 0.71, y: 0.3, radius: 28, color: 'rgba(143, 220, 244, 0.18)' },
    { x: 0.87, y: 0.62, radius: 18, color: 'rgba(141, 223, 121, 0.2)' }
  ];

  let container: HTMLDivElement;
  let stage: Konva.Stage | null = null;
  let boardLayer: Konva.Layer | null = null;
  let pawnLayer: Konva.Layer | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let containerWidth = 0;

  function pointFor(cell: BoardCell) {
    return {
      x: BOARD_PADDING + cell.x * step,
      y: BOARD_PADDING + cell.y * step
    };
  }

  function findCell(cellId: string): BoardCell | null {
    return gameState.board.cells.find((cell) => cell.id === cellId) ?? null;
  }

  function drawBoard() {
    if (!boardLayer) {
      return;
    }

    boardLayer.destroyChildren();

    boardLayer.add(
      new Konva.Rect({
        x: 12,
        y: 12,
        width: boardSize.width - 24,
        height: boardSize.height - 24,
        cornerRadius: 42,
        fill: '#fff3d1',
        stroke: '#f7b86b',
        strokeWidth: 4,
        shadowColor: '#d48838',
        shadowBlur: 22,
        shadowOffsetY: 14,
        shadowOpacity: 0.18
      })
    );

    boardLayer.add(
      new Konva.Rect({
        x: 30,
        y: 30,
        width: boardSize.width - 60,
        height: boardSize.height - 60,
        cornerRadius: 34,
        fill: 'rgba(255, 248, 231, 0.72)',
        stroke: 'rgba(255, 211, 121, 0.5)',
        strokeWidth: 2
      })
    );

    decorativeSpots.forEach((spot) => {
      boardLayer?.add(
        new Konva.Circle({
          x: boardSize.width * spot.x,
          y: boardSize.height * spot.y,
          radius: spot.radius,
          fill: spot.color
        })
      );
    });

    for (const cell of gameState.board.cells) {
      const start = pointFor(cell);

      for (const nextCellId of cell.nextCellIds) {
        const nextCell = findCell(nextCellId);

        if (!nextCell) {
          continue;
        }

        const end = pointFor(nextCell);
        const isDecisionEdge = cell.type === 'PATH_DECISION';

        boardLayer.add(
          new Konva.Line({
            points: [start.x, start.y, end.x, end.y],
            stroke: '#fff9ed',
            strokeWidth: isDecisionEdge ? 30 : 24,
            lineCap: 'round',
            lineJoin: 'round',
            opacity: 0.98
          })
        );

        boardLayer.add(
          new Konva.Line({
            points: [start.x, start.y, end.x, end.y],
            stroke: isDecisionEdge ? '#ffd082' : '#ffe39f',
            strokeWidth: isDecisionEdge ? 18 : 14,
            lineCap: 'round',
            lineJoin: 'round',
            opacity: 0.96
          })
        );

        boardLayer.add(
          new Konva.Line({
            points: [start.x, start.y, end.x, end.y],
            stroke: '#f3a55a',
            strokeWidth: 4,
            lineCap: 'round',
            lineJoin: 'round',
            dash: [9, 14],
            opacity: 0.46
          })
        );
      }
    }

    for (const cell of gameState.board.cells) {
      const point = pointFor(cell);
      const isHovered = hoveredCell === cell.id;
      const isCurrentPlayerCell = currentPlayer?.positionCellId === cell.id;
      const isPendingCell = pendingCellId === cell.id;
      const isGoalCell = cell.type === 'GOAL';
      const tileRadius = Math.max(19, step * 0.26);

      if (isPendingCell || isCurrentPlayerCell || isGoalCell) {
        boardLayer.add(
          new Konva.Circle({
            x: point.x,
            y: point.y,
            radius: tileRadius + 15,
            fill: isGoalCell ? 'rgba(255, 144, 105, 0.24)' : 'rgba(255, 239, 188, 0.72)',
            opacity: 0.9
          })
        );
      }

      boardLayer.add(
        new Konva.Circle({
          x: point.x,
          y: point.y,
          radius: tileRadius + 4,
          fill: '#fffaf0',
          stroke: isHovered ? '#ff8248' : '#edb067',
          strokeWidth: isHovered ? 4 : 2.5,
          shadowColor: '#d79752',
          shadowBlur: 12,
          shadowOffsetY: 5,
          shadowOpacity: 0.18
        })
      );

      const tile = new Konva.Circle({
        x: point.x,
        y: point.y,
        radius: tileRadius,
        fill: typeColors[cell.type],
        stroke: 'rgba(128, 73, 16, 0.22)',
        strokeWidth: 1.5
      });

      tile.on('mouseenter', () => {
        onHoverCell(cell.id);
        if (stage) {
          stage.container().style.cursor = 'default';
        }
      });

      tile.on('mouseleave', () => {
        onHoverCell(null);
      });

      boardLayer.add(tile);

      boardLayer.add(
        new Konva.Text({
          x: point.x - tileRadius,
          y: point.y - 8,
          width: tileRadius * 2,
          align: 'center',
          text: typeMarks[cell.type],
          fill: '#7a4516',
          fontSize: Math.max(11, Math.round(step * 0.14)),
          fontStyle: 'bold',
          fontFamily: 'Trebuchet MS'
        })
      );

      boardLayer.add(
        new Konva.Text({
          x: point.x - step * 0.6,
          y: point.y + tileRadius + 10,
          width: step * 1.2,
          align: 'center',
          text: cell.label,
          fill: '#8c5827',
          fontSize: Math.max(11, Math.round(step * 0.14)),
          fontStyle: isCurrentPlayerCell ? 'bold' : 'normal',
          fontFamily: 'Trebuchet MS'
        })
      );

      boardLayer.add(
        new Konva.Circle({
          x: point.x - tileRadius * 0.74,
          y: point.y - tileRadius * 0.74,
          radius: Math.max(10, tileRadius * 0.34),
          fill: '#fffdf6',
          stroke: '#efb164',
          strokeWidth: 1.5
        })
      );

      boardLayer.add(
        new Konva.Text({
          x: point.x - tileRadius * 1.1,
          y: point.y - tileRadius * 0.94 - 6,
          width: tileRadius * 0.72,
          align: 'center',
          text: String(cell.progress + 1),
          fill: '#9c5d26',
          fontSize: Math.max(9, Math.round(step * 0.11)),
          fontStyle: 'bold',
          fontFamily: 'Trebuchet MS'
        })
      );
    }

    boardLayer.draw();
  }

  function drawPawns() {
    if (!pawnLayer) {
      return;
    }

    const layer = pawnLayer;

    layer.destroyChildren();

    for (const cell of gameState.board.cells) {
      const playersOnCell = gameState.players.filter((player) => player.positionCellId === cell.id);

      playersOnCell.forEach((player, index) => {
        const center = pointFor(cell);
        const offset = PAWN_OFFSETS[index] ?? { x: 0, y: 0 };
        const pawnRadius = Math.max(9, step * 0.12);
        const isActivePawn = player.id === currentPlayer?.id;

        if (isActivePawn) {
          layer.add(
            new Konva.Circle({
              x: center.x + offset.x,
              y: center.y + offset.y,
              radius: pawnRadius + 6,
              stroke: '#fff7d1',
              strokeWidth: 3,
              opacity: 0.95
            })
          );
        }

        layer.add(
          new Konva.Circle({
            x: center.x + offset.x,
            y: center.y + offset.y,
            radius: pawnRadius,
            fill: player.color,
            stroke: '#6c360d',
            strokeWidth: 2.5,
            shadowColor: '#7f491a',
            shadowBlur: 8,
            shadowOffsetY: 4,
            shadowOpacity: 0.2,
            opacity: player.reachedGoal ? 0.86 : 1
          })
        );

        layer.add(
          new Konva.Text({
            x: center.x + offset.x - pawnRadius,
            y: center.y + offset.y - 7,
            width: pawnRadius * 2,
            align: 'center',
            text: (player.name?.[0] ?? player.id.replace('P', '')).toUpperCase(),
            fill: '#fffdf6',
            fontSize: Math.max(10, Math.round(step * 0.12)),
            fontStyle: 'bold',
            fontFamily: 'Trebuchet MS'
          })
        );
      });
    }

    layer.draw();
  }

  onMount(() => {
    containerWidth = container.clientWidth;

    stage = new Konva.Stage({
      container,
      width: boardSize.width,
      height: boardSize.height
    });

    boardLayer = new Konva.Layer();
    pawnLayer = new Konva.Layer();

    stage.add(boardLayer);
    stage.add(pawnLayer);

    stage.on('mouseleave', () => {
      onHoverCell(null);
    });

    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];

      if (entry) {
        containerWidth = entry.contentRect.width;
      }
    });

    resizeObserver.observe(container);
    drawBoard();
    drawPawns();
  });

  onDestroy(() => {
    resizeObserver?.disconnect();
    stage?.destroy();
  });

  $: maxX = Math.max(...gameState.board.cells.map((cell) => cell.x), 1);
  $: maxY = Math.max(...gameState.board.cells.map((cell) => cell.y), 1);
  $: responsiveStep =
    containerWidth > 0
      ? Math.max(MIN_STEP, Math.min(MAX_STEP, Math.floor((containerWidth - BOARD_PADDING * 2 - 42) / (maxX + 1))))
      : FALLBACK_STEP;
  $: step = Math.max(48, Math.round(responsiveStep * uiState.zoom));
  $: boardSize = {
    width: BOARD_PADDING * 2 + maxX * step + step,
    height: BOARD_PADDING * 2 + maxY * step + step
  };
  $: currentPlayer = gameState.players[gameState.currentPlayerIndex] ?? null;
  $: hoveredCell = uiState.hoveredCellId;
  $: boardOverflowing = boardSize.width > containerWidth + 10;
  $: pendingCellId = gameState.pendingDecision?.cellId ?? null;

  $: if (stage && boardLayer && pawnLayer) {
    gameState;
    uiState;
    boardSize;
    step;

    stage.width(boardSize.width);
    stage.height(boardSize.height);
    drawBoard();
    drawPawns();
  }
</script>

<div class="board-shell">
  <div class="board-shell__banner">Poupar rende</div>
  <div class="board-shell__sticker board-shell__sticker--start">Inicio</div>
  <div class="board-shell__sticker board-shell__sticker--goal">Sonho</div>

  <div class="board-shell__legend">
    {#each boardLegend as item (item.label)}
      <span class="legend-chip">
        <i style={`background: ${item.color}`}></i>
        {item.label}
      </span>
    {/each}
  </div>

  {#if boardOverflowing}
    <p class="board-helper">Use a rolagem horizontal ou ajuste o zoom para ver toda a trilha.</p>
  {/if}

  <div class="board-stage" bind:this={container}></div>
</div>
