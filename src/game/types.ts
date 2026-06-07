// Core game domain types — kept framework-free so the logic is easy to unit test.

/** A player is identified by their index (0 = first player, 1 = second player). */
export type Player = number;

/** A single board cell: either empty (null) or owned by a player. */
export type Cell = Player | null;

/** The board is a flat array of length size*size, row-major order. */
export type Board = Cell[];

export type Mode = 'single' | 'local';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameConfig {
  /** Board is `size` x `size`. */
  size: number;
  /** Number of same symbols in a row (any direction) needed to win. */
  winLength: number;
  /** Number of players. MVP free tier is always 2. */
  playerCount: number;
  mode: Mode;
  /** Only relevant when mode === 'single'. */
  difficulty: Difficulty;
}

export type GameOutcome =
  | { status: 'playing' }
  | { status: 'won'; winner: Player; winningCells: number[] }
  | { status: 'draw' };
