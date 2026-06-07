// Single source of truth for what the free tier allows. Everything beyond these
// limits is shown in the UI as a locked "Premium" teaser (no real paywall yet).

export const FREE_MAX_BOARD = 10; // boards up to 10x10 are free; bigger requires subscription
export const FREE_MIN_BOARD = 3;
export const FREE_MAX_PLAYERS = 2; // 3-5 players is a premium feature
export const FREE_SYMBOLS_PER_PLAYER = 1; // multiple symbols per player is premium
export const MIN_WIN_LENGTH = 3;

export const isPremiumBoardSize = (size: number): boolean => size > FREE_MAX_BOARD;
export const isPremiumPlayerCount = (count: number): boolean => count > FREE_MAX_PLAYERS;

/** Marketing copy for the locked teasers shown on the Home screen. */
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
