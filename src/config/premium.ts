// Single source of truth for what each tier allows. Free users get the base
// caps; premium users get the raised limits. The actual `isPremium` flag comes
// from the entitlement layer (`src/premium`) — this module only describes the
// limits and the marketing copy for the upsell.

// --- Free tier caps -------------------------------------------------------
export const FREE_MAX_BOARD = 10; // boards up to 10x10 are free
export const FREE_MIN_BOARD = 3;
export const FREE_MAX_PLAYERS = 2; // 3-5 players is a premium feature
export const FREE_SYMBOLS_PER_PLAYER = 1; // multiple symbols per player is premium
export const MIN_WIN_LENGTH = 3;

// --- Premium tier caps ----------------------------------------------------
export const PREMIUM_MAX_BOARD = 15; // giant boards unlock past the free cap
export const PREMIUM_MAX_PLAYERS = 5; // battle-royale matches
export const PREMIUM_SYMBOLS_PER_PLAYER = 3; // command multiple marks

/** Resolved limits for a given entitlement state. */
export interface Limits {
  minBoard: number;
  maxBoard: number;
  maxPlayers: number;
  symbolsPerPlayer: number;
  minWinLength: number;
}

/** The single helper screens use to size their controls. */
export const getLimits = (isPremium: boolean): Limits => ({
  minBoard: FREE_MIN_BOARD,
  maxBoard: isPremium ? PREMIUM_MAX_BOARD : FREE_MAX_BOARD,
  maxPlayers: isPremium ? PREMIUM_MAX_PLAYERS : FREE_MAX_PLAYERS,
  symbolsPerPlayer: isPremium ? PREMIUM_SYMBOLS_PER_PLAYER : FREE_SYMBOLS_PER_PLAYER,
  minWinLength: MIN_WIN_LENGTH,
});

/** Whether a requested value sits behind the paywall (free tier perspective). */
export const isPremiumBoardSize = (size: number): boolean => size > FREE_MAX_BOARD;
export const isPremiumPlayerCount = (count: number): boolean => count > FREE_MAX_PLAYERS;

/** Marketing copy for the locked teasers shown on the Home/Setup screens. */
export interface PremiumFeature {
  key: string;
  title: string;
  subtitle: string;
  icon: string; // Ionicons name
}

export const PREMIUM_FEATURES: PremiumFeature[] = [
  {
    key: 'players',
    title: 'Up to 5 players',
    subtitle: 'Battle royale tic-tac-toe with friends',
    icon: 'people',
  },
  {
    key: 'symbols',
    title: 'Multiple symbols',
    subtitle: 'Command more than one mark per player',
    icon: 'grid',
  },
  {
    key: 'giant',
    title: 'Giant boards',
    subtitle: 'Play on boards larger than 10 × 10',
    icon: 'expand',
  },
];
