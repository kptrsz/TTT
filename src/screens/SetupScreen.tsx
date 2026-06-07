import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import LockedOption from '../components/LockedOption';
import PremiumModal from '../components/PremiumModal';
import PrimaryButton from '../components/PrimaryButton';
import Stepper from '../components/Stepper';
import { FREE_MAX_BOARD, FREE_MIN_BOARD, MIN_WIN_LENGTH } from '../config/premium';
import { Difficulty } from '../game/types';
import { colors, radius, spacing, typography } from '../theme/theme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Setup'>;

const DIFFICULTIES: { key: Difficulty; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'easy', label: 'Easy', icon: 'leaf' },
  { key: 'medium', label: 'Medium', icon: 'flame' },
  { key: 'hard', label: 'Hard', icon: 'skull' },
];

export default function SetupScreen({ route, navigation }: Props) {
  const { mode } = route.params;
  const [size, setSize] = useState(3);
  const [winLength, setWinLength] = useState(3);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [premium, setPremium] = useState<{ title: string; message: string } | null>(null);

  const onSizeChange = (next: number) => {
    setSize(next);
    // Win length can never exceed the board size.
    if (winLength > next) setWinLength(next);
  };

  const start = () => {
    navigation.navigate('Game', {
      config: { size, winLength, playerCount: 2, mode, difficulty },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInUp.duration(400)}>
          <Text style={styles.heading}>
            {mode === 'single' ? 'Single Player' : 'Local Multiplayer'}
          </Text>
          <Text style={styles.sub}>Customise the match, then start playing.</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(80).duration(400)} style={styles.group}>
          <Stepper
            label="Board size"
            value={size}
            min={FREE_MIN_BOARD}
            max={FREE_MAX_BOARD}
            onChange={onSizeChange}
            format={(v) => `${v} × ${v}`}
            hint={`${FREE_MIN_BOARD}–${FREE_MAX_BOARD} (free)`}
            onExceedMax={() =>
              setPremium({
                title: 'Giant boards',
                message: `Boards larger than ${FREE_MAX_BOARD} × ${FREE_MAX_BOARD} are a Premium feature. Coming soon!`,
              })
            }
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(140).duration(400)} style={styles.group}>
          <Stepper
            label="In a row to win"
            value={winLength}
            min={MIN_WIN_LENGTH}
            max={size}
            onChange={setWinLength}
            format={(v) => `${v} in a row`}
            hint={`up to ${size}`}
          />
        </Animated.View>

        {mode === 'single' ? (
          <Animated.View entering={FadeInUp.delay(200).duration(400)} style={styles.group}>
            <Text style={styles.label}>AI difficulty</Text>
            <View style={styles.segmented}>
              {DIFFICULTIES.map((d) => {
                const active = difficulty === d.key;
                return (
                  <Pressable
                    key={d.key}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setDifficulty(d.key);
                    }}
                    style={[styles.segment, active && styles.segmentActive]}
                  >
                    <Ionicons
                      name={d.icon}
                      size={18}
                      color={active ? '#fff' : colors.textSecondary}
                    />
                    <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                      {d.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInUp.delay(260).duration(400)} style={styles.group}>
          <Text style={styles.label}>Players</Text>
          <View style={styles.playersCard}>
            <Ionicons name="people" size={20} color={colors.accent} />
            <Text style={styles.playersText}>
              {mode === 'single' ? 'You vs AI' : '2 players · pass & play'}
            </Text>
          </View>
          <View style={{ marginTop: spacing.sm }}>
            <LockedOption
              title="Add more players"
              subtitle="Play 3–5 way matches"
              icon="person-add"
              onPress={() =>
                setPremium({
                  title: 'More players',
                  message: 'Matches with 3–5 players are a Premium feature. Coming soon!',
                })
              }
            />
          </View>
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton label="Start game" icon="play" onPress={start} />
      </View>

      <PremiumModal
        visible={premium !== null}
        title={premium?.title}
        message={premium?.message}
        onClose={() => setPremium(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  sub: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  group: {
    marginTop: spacing.lg,
  },
  label: {
    ...typography.subheading,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.sm,
  },
  segmentActive: {
    backgroundColor: colors.accent,
  },
  segmentText: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  segmentTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  playersCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  playersText: {
    ...typography.subheading,
    color: colors.textPrimary,
    marginLeft: spacing.md,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.backgroundAlt,
  },
});
