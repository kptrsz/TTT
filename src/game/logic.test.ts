import {
  applyMove,
  availableMoves,
  checkWinFrom,
  createBoard,
  getOutcome,
  isFull,
  findWinningMove,
} from './logic';
import { Board, Player } from './types';

const X: Player = 0;
const O: Player = 1;

/** Build a board from a compact string grid using 'X', 'O', and '.' for empty. */
function fromGrid(rows: string[]): { board: Board; size: number } {
  const size = rows.length;
  const board: Board = [];
  for (const row of rows) {
    const cells = row.replace(/\s/g, '').split('');
    expect(cells.length).toBe(size);
    for (const ch of cells) {
      board.push(ch === 'X' ? X : ch === 'O' ? O : null);
    }
  }
  return { board, size };
}

describe('createBoard', () => {
  it('creates an empty size*size board', () => {
    const b = createBoard(3);
    expect(b).toHaveLength(9);
    expect(b.every((c) => c === null)).toBe(true);
  });
});

describe('checkWinFrom on 3x3', () => {
  it('detects a horizontal win', () => {
    const { board, size } = fromGrid(['XXX', 'OO.', '...']);
    expect(checkWinFrom(board, size, 3, 2, X)).toEqual([0, 1, 2]);
  });

  it('detects a vertical win', () => {
    const { board, size } = fromGrid(['X.O', 'X.O', 'X..']);
    expect(checkWinFrom(board, size, 3, 6, X)).toEqual([0, 3, 6]);
  });

  it('detects a main-diagonal win', () => {
    const { board, size } = fromGrid(['X.O', 'OX.', '..X']);
    expect(checkWinFrom(board, size, 3, 8, X)).toEqual([0, 4, 8]);
  });

  it('detects an anti-diagonal win', () => {
    const { board, size } = fromGrid(['O.X', 'OX.', 'X..']);
    expect(checkWinFrom(board, size, 3, 6, X)).toEqual([2, 4, 6]);
  });

  it('returns null when there is no win', () => {
    const { board, size } = fromGrid(['XO.', '.X.', '..O']);
    expect(checkWinFrom(board, size, 3, 4, X)).toBeNull();
  });
});

describe('checkWinFrom with custom win length on a larger board', () => {
  it('detects 4-in-a-row on a 6x6 board', () => {
    const rows = [
      '......',
      '......',
      '.XXXX.',
      '......',
      '......',
      '......',
    ];
    const { board, size } = fromGrid(rows);
    // The run is at row 2, cols 1..4 => indices 13,14,15,16. Last placed = 16.
    expect(checkWinFrom(board, size, 4, 16, X)).toEqual([13, 14, 15, 16]);
  });

  it('does not falsely detect a win across a row boundary (no wrap)', () => {
    // Row 0 ends with X at col 2, row 1 starts with X at col 0 — must NOT count as a run.
    const rows = ['..X', 'X..', '...'];
    const { board, size } = fromGrid(rows);
    expect(checkWinFrom(board, size, 3, 2, X)).toBeNull();
    expect(checkWinFrom(board, size, 3, 3, X)).toBeNull();
  });

  it('requires the full winLength (3 marks do not win when winLength is 4)', () => {
    const rows = [
      '......',
      '......',
      '.XXX..',
      '......',
      '......',
      '......',
    ];
    const { board, size } = fromGrid(rows);
    expect(checkWinFrom(board, size, 4, 15, X)).toBeNull();
  });
});

describe('getOutcome', () => {
  it('reports a win', () => {
    const { board, size } = fromGrid(['XXX', 'OO.', '...']);
    expect(getOutcome(board, size, 3, 2, X)).toEqual({
      status: 'won',
      winner: X,
      winningCells: [0, 1, 2],
    });
  });

  it('reports a draw on a full board with no winner', () => {
    const { board, size } = fromGrid(['XOX', 'XOO', 'OXX']);
    expect(isFull(board)).toBe(true);
    expect(getOutcome(board, size, 3, 8, X).status).toBe('draw');
  });

  it('reports playing when the board is not full and no win', () => {
    const { board, size } = fromGrid(['XO.', '.X.', '..O']);
    expect(getOutcome(board, size, 3, 4, X).status).toBe('playing');
  });
});

describe('helpers', () => {
  it('applyMove is immutable', () => {
    const b = createBoard(3);
    const b2 = applyMove(b, 4, X);
    expect(b[4]).toBeNull();
    expect(b2[4]).toBe(X);
  });

  it('availableMoves lists empty cells', () => {
    const { board } = fromGrid(['XO.', '.X.', '..O']);
    expect(availableMoves(board).sort((a, c) => a - c)).toEqual([2, 3, 5, 6, 7]);
  });

  it('findWinningMove finds the completing cell', () => {
    const { board, size } = fromGrid(['XX.', 'OO.', '...']);
    expect(findWinningMove(board, size, 3, X)).toBe(2);
  });
});
