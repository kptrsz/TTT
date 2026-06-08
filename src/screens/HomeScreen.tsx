import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import LockedOption from '../components/LockedOption';
import PrimaryButton from '../components/PrimaryButton';
import { PREMIUM_FEATURES } from '../config/premium';
import { useEntitlement } from '../premium/EntitlementContext';
import { colors, playerColors, playerSymbols, spacing, typography } from '../theme/theme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { isPremium } = useEntitlement();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
          <View style={styles.logoRow}>
            {playerSymbols.slice(0, 2).map((s, i) => (
              <Text key={i} style={[styles.logo, { color: playerColors[i] }]}>
                {s}
              </Text>
            ))}
          </View>
          <Text style={styles.title}>Tic Tac Toe</Text>
          <Text style={styles.subtitle}>Classic game, your rules</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(150).duration(500)} style={styles.actions}>
          <PrimaryButton
            label="Single Player"
            icon="person"
            onPress={() => navigation.navigate('Setup', { mode: 'single' })}
          />
          <PrimaryButton
            label="Local Multiplayer"
            icon="people"
            variant="secondary"
            onPress={() => navigation.navigate('Setup', { mode: 'local' })}
            style={{ marginTop: spacing.md }}
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300).duration(500)} style={styles.premiumSection}>
          <Text style={styles.sectionLabel}>{isPremium ? 'Premium' : 'Unlock with Premium'}</Text>
          {PREMIUM_FEATURES.map((feature) => (
            <View key={feature.key} style={{ marginBottom: spacing.sm }}>
              <LockedOption
                title={feature.title}
                subtitle={feature.subtitle}
                icon={feature.icon as never}
                unlocked={isPremium}
                onPress={() => navigation.navigate('Paywall', { highlight: feature.key })}
              />
            </View>
          ))}
          {!isPremium ? (
            <PrimaryButton
              label="Go Premium"
              icon="sparkles"
              variant="secondary"
              onPress={() => navigation.navigate('Paywall')}
              style={{ marginTop: spacing.sm }}
            />
          ) : null}
        </Animated.View>
      </ScrollView>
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
    paddingTop: spacing.xxl,
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  logo: {
    fontSize: 64,
    fontWeight: '800',
    marginHorizontal: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  actions: {
    marginBottom: spacing.xl,
  },
  premiumSection: {
    marginTop: 'auto',
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
});
