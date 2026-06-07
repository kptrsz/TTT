import {
  applyMove,
  availableMoves,
  checkWinFrom,
  cloneBoard,
  findWinningMove,
  indexToRowCol,
  isFull,
  rowColToIndex,
} from './logic';
import { Board, Difficulty, Player } from './types';

const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

// Weight for having `n` of the player's own marks in an otherwise-open window.
// Grows fast so the AI strongly prefers extending longer runs.
const RUN_WEIGHTS = [0, 1, 8, 40, 200, 1000, 5000, 25000];
const weightFor = (n: number) => RUN_WEIGHTS[Math.min(n, RUN_WEIGHTS.length - 1)];

const randomChoice = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/**
 * On large boards, only consider empty cells adjacent to existing pieces (Chebyshev
 * distance 1). This keeps the AI responsive without meaningfully weakening it, since
 * useful moves are almost always next to the action. Falls back to the center on an
 * empty board, and to all empties on small (<=3x3) boards.
 */
function candidateMoves(board: Board, size: number): number[] {
  const empties = availableMoves(board);
  if (size <= 3) return empties;
  if (board.every((c) => c === null)) {
    return [rowColToIndex(Math.floor(size / 2), Math.floor(size / 2), size)];
  }
  const candidates: number[] = [];
  for (const idx of empties) {
    const [r, c] = indexToRowCol(idx, size);
    let near = false;
    for (let dr = -1; dr <= 1 && !near; dr++) {
      for (let dc = -1; dc <= 1 && !near; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[rowColToIndex(nr, nc, size)] !== null) {
          near = true;
        }
      }
    }
    if (near) candidates.push(idx);
  }
  return candidates.length ? candidates : empties;
}

/**
 * Heuristic value of placing `player` at `index`: scans every length-`winLength`
 * window through the cell. Windows containing an opponent mark are dead (worth 0);
 * otherwise they contribute a weight based on how many of the player's marks they'd hold.
 */
function placementScore(
  board: Board,
  size: number,
  winLength: number,
  index: number,
  player: Player,
  opponent: Player
): number {
  const [row, col] = indexToRowCol(index, size);
  let score = 0;

  for (const [dr, dc] of DIRECTIONS) {
    // Slide a window of length winLength so that it always covers `index`.
    for (let offset = -(winLength - 1); offset <= 0; offset++) {
      let ownCount = 1; // the hypothetical placement at `index`
      let blocked = false;
      let onBoard = true;
      for (let k = 0; k < winLength; k++) {
        const r = row + (offset + k) * dr;
        const c = col + (offset + k) * dc;
        if (r < 0 || r >= size || c < 0 || c >= size) {
          onBoard = false;
          break;
        }
        const cell = board[rowColToIndex(r, c, size)];
        if (cell === opponent) {
          blocked = true;
          break;
        }
        if (cell === player) ownCount++;
      }
      if (onBoard && !blocked) score += weightFor(ownCount);
    }
  }
  return score;
}

/** Count how many distinct immediate winning moves `player` has on this board. */
function countWinningMoves(board: Board, size: number, winLength: number, player: Player): number {
  let count = 0;
  for (const move of candidateMoves(board, size)) {
    const next = applyMove(board, move, player);
    if (checkWinFrom(next, size, winLength, move, player)) count++;
  }
  return count;
}

// ---- Minimax (used for small 3x3 boards on Hard, where it's perfect & fast) ----

function minimax(
  board: Board,
  size: number,
  winLength: number,
  current: Player,
  ai: Player,
  human: Player,
  lastIndex: number,
  lastPlayer: Player,
  depth: number,
  alpha: number,
  beta: number
): number {
  if (lastIndex >= 0 && checkWinFrom(board, size, winLength, lastIndex, lastPlayer)) {
    return lastPlayer === ai ? 100 - depth : depth - 100;
  }
  if (isFull(board)) return 0;

  const moves = availableMoves(board);
  if (current === ai) {
    let best = -Infinity;
    for (const move of moves) {
      const next = applyMove(board, move, current);
      const val = minimax(next, size, winLength, human, ai, human, move, current, depth + 1, alpha, beta);
      best = Math.max(best, val);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const move of moves) {
    const next = applyMove(board, move, current);
    const val = minimax(next, size, winLength, ai, ai, human, move, current, depth + 1, alpha, beta);
    best = Math.min(best, val);
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function bestMinimaxMove(board: Board, size: number, winLength: number, ai: Player, human: Player): number {
  let bestVal = -Infinity;
  let bestMove = availableMoves(board)[0];
  for (const move of availableMoves(board)) {
    const next = applyMove(board, move, ai);
    const val = minimax(next, size, winLength, human, ai, human, move, ai, 1, -Infinity, Infinity);
    if (val > bestVal) {
      bestVal = val;
      bestMove = move;
    }
  }
  return bestMove;
}

// ---- Heuristic move selection (Medium, and Hard on large boards) ----

function bestHeuristicMove(
  board: Board,
  size: number,
  winLength: number,
  ai: Player,
  human: Player,
  avoidSelfSabotage: boolean
): number {
  const candidates = candidateMoves(board, size);
  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (const move of candidates) {
    // Combine our offensive potential with the value of denying the opponent this cell.
    const offense = placementScore(board, size, winLength, move, ai, human);
    const defense = placementScore(board, size, winLength, move, human, ai);
    let score = offense + 0.9 * defense;

    if (avoidSelfSabotage) {
      // Penalise moves that hand the opponent an immediate win next turn.
      const next = applyMove(board, move, ai);
      if (findWinningMove(next, size, winLength, human) !== null) {
        score -= 100000;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }
  return randomChoice(bestMoves);
}

/**
 * Pick the AI's move. `ai` is the AI's player id; the opponent (human) is assumed to be
 * the only other player in the 2-player MVP.
 */
export function getAIMove(
  board: Board,
  size: number,
  winLength: number,
  difficulty: Difficulty,
  ai: Player,
  human: Player
): number {
  const empties = availableMoves(board);
  if (empties.length === 0) return -1;

  if (difficulty === 'easy') {
    // Mostly random; occasionally grabs an obvious win. Very beatable.
    if (Math.random() < 0.3) {
      const win = findWinningMove(board, size, winLength, ai);
      if (win !== null) return win;
    }
    return randomChoice(empties);
  }

  // Both Medium and Hard always take a win and always block an immediate loss.
  const win = findWinningMove(board, size, winLength, ai);
  if (win !== null) return win;
  const block = findWinningMove(board, size, winLength, human);
  if (block !== null) return block;

  if (difficulty === 'hard') {
    // Small boards: solve exactly.
    if (size <= 3) {
      return bestMinimaxMove(board, size, winLength, ai, human);
    }
    // Larger boards: create our own fork, then stop the opponent's fork, else heuristic.
    for (const move of candidateMoves(board, size)) {
      const next = applyMove(board, move, ai);
      if (countWinningMoves(next, size, winLength, ai) >= 2) return move;
    }
    for (const move of candidateMoves(board, size)) {
      const next = applyMove(board, move, human);
      if (countWinningMoves(next, size, winLength, human) >= 2) return move;
    }
    return bestHeuristicMove(board, size, winLength, ai, human, true);
  }

  // Medium.
  return bestHeuristicMove(board, size, winLength, ai, human, false);
}

export { cloneBoard };
