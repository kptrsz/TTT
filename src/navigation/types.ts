import { GameConfig, Mode } from '../game/types';

export type RootStackParamList = {
  Home: undefined;
  Setup: { mode: Mode };
  Game: { config: GameConfig };
  Paywall: { highlight?: string } | undefined;
};
