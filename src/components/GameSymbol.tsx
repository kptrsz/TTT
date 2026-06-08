import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { playerColors, playerSymbols } from '../theme/theme';

interface Props {
  player: number;
  size: number; // font size, derived from cell size
}

/**
 * A player's mark. It springs into place via an `entering` layout animation, which
 * is reliable across mounts — and crucially the text is fully visible by default, so
 * the mark always renders even if the entrance animation is skipped on a platform.
 */
export default function GameSymbol({ player, size }: Props) {
  return (
    <Animated.Text
      entering={ZoomIn.springify().damping(12).stiffness(180).mass(0.6)}
      style={[
        styles.symbol,
        { fontSize: size, color: playerColors[player % playerColors.length] },
      ]}
    >
      {playerSymbols[player % playerSymbols.length]}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  symbol: {
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
});
