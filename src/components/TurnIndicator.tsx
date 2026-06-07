import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors, playerColors, playerNames, playerSymbols, radius, spacing, typography } from '../theme/theme';

interface Props {
  player: number;
  thinking?: boolean;
  label?: string;
}

/** Shows whose turn it is, with the accent color crossfading to the active player. */
export default function TurnIndicator({ player, thinking, label }: Props) {
  const color = playerColors[player % playerColors.length];

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: withTiming(color, { duration: 250 }),
    backgroundColor: withTiming(`${color}22`, { duration: 250 }),
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Text style={[styles.symbol, { color }]}>{playerSymbols[player % playerSymbols.length]}</Text>
      <View>
        <Text style={styles.label}>{thinking ? 'Thinking…' : 'Turn'}</Text>
        <Text style={[styles.name, { color }]}>
          {label ?? playerNames[player % playerNames.length]}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  symbol: {
    fontSize: 30,
    fontWeight: '800',
    marginRight: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
  },
  name: {
    ...typography.subheading,
  },
});
