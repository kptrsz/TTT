import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, playerColors, radius } from '../theme/theme';
import { Cell as CellValue } from '../game/types';
import GameSymbol from './GameSymbol';

interface Props {
  index: number;
  value: CellValue;
  size: number; // pixel size of the cell
  isWinning: boolean;
  disabled: boolean;
  onPress: (index: number) => void;
}

function Cell({ index, value, size, isWinning, disabled, onPress }: Props) {
  const glow = useSharedValue(0);

  useEffect(() => {
    if (isWinning) {
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 420 }),
          withTiming(0.35, { duration: 420 })
        ),
        -1,
        true
      );
    } else {
      glow.value = withTiming(0, { duration: 200 });
    }
  }, [isWinning, glow]);

  const winColor = value !== null ? playerColors[value % playerColors.length] : colors.gold;
  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: isWinning ? winColor : colors.border,
    backgroundColor: isWinning
      ? `rgba(255,255,255,${0.06 + glow.value * 0.12})`
      : colors.surface,
    shadowOpacity: glow.value * 0.9,
    shadowColor: winColor,
    shadowRadius: 12,
    elevation: isWinning ? 8 : 0,
  }));

  return (
    <Pressable
      onPress={() => onPress(index)}
      disabled={disabled || value !== null}
      testID={`cell-${index}`}
      style={{ padding: 3 }}
    >
      <Animated.View
        style={[
          styles.cell,
          { width: size, height: size, borderRadius: Math.max(6, size * 0.16) },
          animatedStyle,
        ]}
      >
        {value !== null ? <GameSymbol player={value} size={size * 0.62} /> : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
});

// Memoise: a cell only needs to re-render when its own props change, which keeps
// large boards smooth (placing a mark won't re-render every cell).
export default React.memo(Cell);
