import { getAIMove } from './ai';
import { createBoard, checkWinFrom, applyMove } from './logic';
import { Board, Player } from './types';

const X: Player = 0; // human in these tests
const O: Player = 1; // AI in these tests

function fromGrid(rows: string[]): { board: Board; size: number } {
  const size = rows.length;
  const board: Board = [];
  for (const row of rows) {
    for (const ch of row.replace(/\s/g, '').split('')) {
      board.push(ch === 'X' ? X : ch === 'O' ? O : null);
    }
  }
  return { board, size };
}

describe('getAIMove — Hard always takes a win', () => {
  it('completes its own line instead of anything else', () => {
    const { board, size } = fromGrid(['OO.', 'XX.', '...']);
    // AI is O; playing index 2 wins immediately.
    expect(getAIMove(board, size, 3, 'hard', O, X)).toBe(2);
  });
});

describe('getAIMove — Hard always blocks an immediate loss', () => {
  it('blocks the opponent completing a line', () => {
    const { board, size } = fromGrid(['XX.', 'O..', '...']);
    // Human (X) threatens to win at index 2; AI (O) must block there.
    expect(getAIMove(board, size, 3, 'hard', O, X)).toBe(2);
  });
});

describe('getAIMove — Medium also blocks', () => {
  it('blocks an immediate threat', () => {
    const { board, size } = fromGrid(['XX.', 'O..', '...']);
    expect(getAIMove(board, size, 3, 'medium', O, X)).toBe(2);
  });
});

describe('getAIMove — Hard 3x3 is unbeatable', () => {
  it('never loses when playing second against random play (sampled)', () => {
    const size = 3;
    const winLength = 3;
    for (let game = 0; game < 40; game++) {
      let board = createBoard(size);
      let current: Player = X; // human moves first, plays randomly
      let last = -1;
      let lastPlayer: Player = X;
      while (true) {
        const empties: number[] = [];
        board.forEach((c, i) => c === null && empties.push(i));
        if (empties.length === 0) break; // draw
        let move: number;
        if (current === X) {
          move = empties[Math.floor(Math.random() * empties.length)];
        } else {
          move = getAIMove(board, size, winLength, 'hard', O, X);
        }
        board = applyMove(board, move, current);
        last = move;
        lastPlayer = current;
        if (checkWinFrom(board, size, winLength, last, lastPlayer)) break;
        current = current === X ? O : X;
      }
      // The human (X) must never win against a perfect AI.
      const humanWon =
        last >= 0 && lastPlayer === X && !!checkWinFrom(board, size, winLength, last, X);
      expect(humanWon).toBe(false);
    }
  });
});

describe('getAIMove — returns a legal move', () => {
  it('picks an empty cell on a larger board', () => {
    const board = createBoard(8);
    const move = getAIMove(board, 8, 5, 'medium', O, X);
    expect(board[move]).toBeNull();
  });
});
