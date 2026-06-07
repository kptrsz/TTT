import { Board, Cell, GameOutcome, Player } from './types';

/** Create an empty size×size board. */
export function createBoard(size: number): Board {
  return new Array(size * size).fill(null);
}

export function cloneBoard(board: Board): Board {
  return board.slice();
}

export const indexToRowCol = (index: number, size: number): [number, number] => [
  Math.floor(index / size),
  index % size,
];

export const rowColToIndex = (row: number, col: number, size: number): number =>
  row * size + col;

export function availableMoves(board: Board): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

export function isFull(board: Board): boolean {
  return board.every((c) => c !== null);
}

/** Immutably place `player`'s mark at `index`. */
export function applyMove(board: Board, index: number, player: Player): Board {
  const next = cloneBoard(board);
  next[index] = player;
  return next;
}

// The four line directions to scan (the opposite directions are handled by
// walking both ways from the placed cell): horizontal, vertical, and the two diagonals.
const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], // →
  [1, 0], // ↓
  [1, 1], // ↘
  [1, -1], // ↙
];

/**
 * Starting from the just-played cell at `lastIndex`, check whether `player` now has
 * `winLength` (or more) marks in a row in any direction. Returns the list of winning
 * cell indices (the full run) if so, otherwise null. O(winLength) per direction.
 */
export function checkWinFrom(
  board: Board,
  size: number,
  winLength: number,
  lastIndex: number,
  player: Player
): number[] | null {
  if (board[lastIndex] !== player) return null;
  const [row, col] = indexToRowCol(lastIndex, size);

  for (const [dr, dc] of DIRECTIONS) {
    const line: number[] = [lastIndex];

    // Walk forward.
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < size && c >= 0 && c < size && board[rowColToIndex(r, c, size)] === player) {
      line.push(rowColToIndex(r, c, size));
      r += dr;
      c += dc;
    }

    // Walk backward.
    r = row - dr;
    c = col - dc;
    while (r >= 0 && r < size && c >= 0 && c < size && board[rowColToIndex(r, c, size)] === player) {
      line.unshift(rowColToIndex(r, c, size));
      r -= dr;
      c -= dc;
    }

    if (line.length >= winLength) {
      // Trim to exactly winLength cells (centred on the run) for a tidy highlight.
      return line;
    }
  }

  return null;
}

/**
 * Determine the game outcome after `lastIndex` was played by `lastPlayer`.
 * Pass lastIndex = -1 to only test for a draw (e.g. initial state).
 */
export function getOutcome(
  board: Board,
  size: number,
  winLength: number,
  lastIndex: number,
  lastPlayer: Player
): GameOutcome {
  if (lastIndex >= 0) {
    const winningCells = checkWinFrom(board, size, winLength, lastIndex, lastPlayer);
    if (winningCells) {
      return { status: 'won', winner: lastPlayer, winningCells };
    }
  }
  if (isFull(board)) {
    return { status: 'draw' };
  }
  return { status: 'playing' };
}

/** Does `player` have a winning move available right now? Returns that move index or null. */
export function findWinningMove(
  board: Board,
  size: number,
  winLength: number,
  player: Player
): number | null {
  for (const move of availableMoves(board)) {
    const next = applyMove(board, move, player);
    if (checkWinFrom(next, size, winLength, move, player)) {
      return move;
    }
  }
  return null;
}

export const nextPlayer = (current: Player, playerCount: number): Player =>
  (current + 1) % playerCount;
