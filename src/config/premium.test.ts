import {
  FREE_MAX_BOARD,
  FREE_MAX_PLAYERS,
  FREE_MIN_BOARD,
  FREE_SYMBOLS_PER_PLAYER,
  MIN_WIN_LENGTH,
  PREMIUM_MAX_BOARD,
  PREMIUM_MAX_PLAYERS,
  PREMIUM_SYMBOLS_PER_PLAYER,
  getLimits,
  isPremiumBoardSize,
  isPremiumPlayerCount,
} from './premium';

describe('getLimits', () => {
  it('returns the free caps for non-premium users', () => {
    expect(getLimits(false)).toEqual({
      minBoard: FREE_MIN_BOARD,
      maxBoard: FREE_MAX_BOARD,
      maxPlayers: FREE_MAX_PLAYERS,
      symbolsPerPlayer: FREE_SYMBOLS_PER_PLAYER,
      minWinLength: MIN_WIN_LENGTH,
    });
  });

  it('raises the caps for premium users', () => {
    expect(getLimits(true)).toEqual({
      minBoard: FREE_MIN_BOARD,
      maxBoard: PREMIUM_MAX_BOARD,
      maxPlayers: PREMIUM_MAX_PLAYERS,
      symbolsPerPlayer: PREMIUM_SYMBOLS_PER_PLAYER,
      minWinLength: MIN_WIN_LENGTH,
    });
  });

  it('only ever raises (never lowers) limits for premium', () => {
    const free = getLimits(false);
    const premium = getLimits(true);
    expect(premium.maxBoard).toBeGreaterThan(free.maxBoard);
    expect(premium.maxPlayers).toBeGreaterThan(free.maxPlayers);
    expect(premium.symbolsPerPlayer).toBeGreaterThan(free.symbolsPerPlayer);
  });
});

describe('paywall predicates', () => {
  it('flags board sizes beyond the free cap', () => {
    expect(isPremiumBoardSize(FREE_MAX_BOARD)).toBe(false);
    expect(isPremiumBoardSize(FREE_MAX_BOARD + 1)).toBe(true);
  });

  it('flags player counts beyond the free cap', () => {
    expect(isPremiumPlayerCount(FREE_MAX_PLAYERS)).toBe(false);
    expect(isPremiumPlayerCount(FREE_MAX_PLAYERS + 1)).toBe(true);
  });
});
