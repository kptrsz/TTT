import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { GameOutcome } from '../game/types';
import {
  colors,
  playerColors,
  playerNames,
  playerSymbols,
  radius,
  shadow,
  spacing,
  typography,
} from '../theme/theme';
import PrimaryButton from './PrimaryButton';

interface Props {
  outcome: GameOutcome;
  visible: boolean;
  playerLabels: string[];
  onPlayAgain: () => void;
  onHome: () => void;
}

export default function WinnerModal({
  outcome,
  visible,
  playerLabels,
  onPlayAgain,
  onHome,
}: Props) {
  const isWin = outcome.status === 'won';
  const winner = isWin ? outcome.winner : 0;
  const accent = isWin ? playerColors[winner % playerColors.length] : colors.textSecondary;
  const winnerName = isWin
    ? playerLabels[winner] ?? playerNames[winner % playerNames.length]
    : '';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Animated.View entering={FadeIn.duration(180)} style={styles.backdrop}>
        <Animated.View
          entering={ZoomIn.springify().damping(14)}
          style={[styles.card, shadow.card]}
        >
          {isWin ? (
            <>
              <View style={[styles.symbolCircle, { borderColor: accent }]}>
                <Text style={[styles.symbol, { color: accent }]}>
                  {playerSymbols[winner % playerSymbols.length]}
                </Text>
              </View>
              <Text style={styles.title}>Winner!</Text>
              <Text style={[styles.subtitle, { color: accent }]}>{winnerName}</Text>
            </>
          ) : (
            <>
              <View style={[styles.symbolCircle, { borderColor: colors.textSecondary }]}>
                <Ionicons name="hand-left" size={40} color={colors.textSecondary} />
              </View>
              <Text style={styles.title}>It's a draw</Text>
              <Text style={styles.subtitle}>Nobody wins this round</Text>
            </>
          )}

          <View style={styles.actions}>
            <PrimaryButton label="Play again" icon="refresh" onPress={onPlayAgain} />
            <PrimaryButton
              label="Home"
              icon="home"
              variant="secondary"
              onPress={onHome}
              style={{ marginTop: spacing.sm }}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  symbolCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  symbol: {
    fontSize: 52,
    fontWeight: '800',
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.subheading,
    marginTop: spacing.xs,
    color: colors.textSecondary,
  },
  actions: {
    width: '100%',
    marginTop: spacing.xl,
  },
});
