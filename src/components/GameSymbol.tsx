import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { playerColors, playerSymbols } from '../theme/theme';

interface Props {
  player: number;
  size: number; // font size, derived from cell size
}

/** A player's mark that springs into place when it first appears. */
export default function GameSymbol({ player, size }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(1, { damping: 9, stiffness: 180, mass: 0.6 });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: 0.4 + progress.value * 0.6 },
      { rotate: `${(1 - progress.value) * -25}deg` },
    ],
    opacity: withTiming(progress.value, { duration: 120 }),
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Text
        style={[
          styles.symbol,
          { fontSize: size, color: playerColors[player % playerColors.length] },
        ]}
      >
        {playerSymbols[player % playerSymbols.length]}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  symbol: {
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
});
