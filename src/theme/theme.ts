// Centralised design tokens so the whole app stays visually cohesive.

export const colors = {
  background: '#0F1226',
  backgroundAlt: '#171A33',
  surface: '#1F2347',
  surfaceAlt: '#272C57',
  border: '#33386B',
  textPrimary: '#F5F6FF',
  textSecondary: '#A6ABD6',
  textMuted: '#6F75A8',
  accent: '#6C7BFF',
  accentSoft: '#3A3F7A',
  success: '#3DDC97',
  danger: '#FF6B6B',
  gold: '#FFC857',
  overlay: 'rgba(10, 12, 30, 0.78)',
};

// Distinct, accessible colors for each player's symbol (index = player id).
export const playerColors = [
  '#6C7BFF', // X  — indigo
  '#FF8FA3', // O  — pink
  '#3DDC97', // △  — green   (reserved for premium multiplayer)
  '#FFC857', // ◇  — gold
  '#5BC0EB', // ▢  — sky
];

export const playerSymbols = ['×', '○', '△', '◇', '▢'];

export const playerNames = ['Player X', 'Player O', 'Player △', 'Player ◇', 'Player ▢'];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  pill: 999,
};

export const typography = {
  title: { fontSize: 40, fontWeight: '800' as const, letterSpacing: 1 },
  heading: { fontSize: 24, fontWeight: '700' as const },
  subheading: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '500' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 14,
    elevation: 10,
  }),
};
