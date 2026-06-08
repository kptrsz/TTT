import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import { PREMIUM_FEATURES } from '../config/premium';
import { useEntitlement } from '../premium/EntitlementContext';
import { colors, radius, shadow, spacing, typography } from '../theme/theme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Paywall'>;

export default function PaywallScreen({ navigation }: Props) {
  const { isPremium, packages, busy, purchase, restore } = useEntitlement();
  const [selected, setSelected] = useState<string | null>(null);

  const activeId = selected ?? packages.find((p) => p.bestValue)?.id ?? packages[0]?.id ?? null;

  const onSubscribe = async () => {
    if (!activeId) return;
    try {
      const ok = await purchase(activeId);
      if (ok) {
        Alert.alert('Welcome to Premium', 'All features are now unlocked. Enjoy!');
        navigation.goBack();
      }
    } catch (e) {
      Alert.alert('Purchase failed', e instanceof Error ? e.message : 'Please try again.');
    }
  };

  const onRestore = async () => {
    try {
      const ok = await restore();
      Alert.alert(
        ok ? 'Purchases restored' : 'Nothing to restore',
        ok ? 'Your Premium subscription is active again.' : 'No previous purchase was found.',
      );
      if (ok) navigation.goBack();
    } catch {
      Alert.alert('Restore failed', 'Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <Pressable style={styles.close} onPress={() => navigation.goBack()} hitSlop={12}>
        <Ionicons name="close" size={26} color={colors.textSecondary} />
      </Pressable>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="sparkles" size={36} color={colors.gold} />
          </View>
          <Text style={styles.title}>Tic Tac Toe Premium</Text>
          <Text style={styles.subtitle}>Unlock everything with one subscription.</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(80).duration(400)} style={styles.features}>
          {PREMIUM_FEATURES.map((f) => (
            <View key={f.key} style={styles.featureRow}>
              <Ionicons name="checkmark-circle" size={22} color={colors.success} />
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureSubtitle}>{f.subtitle}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {isPremium ? (
          <Animated.View entering={FadeInUp.delay(140).duration(400)} style={styles.activeCard}>
            <Ionicons name="shield-checkmark" size={22} color={colors.success} />
            <Text style={styles.activeText}>Premium is active — thanks for your support!</Text>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInUp.delay(140).duration(400)} style={styles.plans}>
            {packages.map((p) => {
              const active = p.id === activeId;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setSelected(p.id)}
                  style={[styles.plan, active && styles.planActive]}
                >
                  <View style={styles.planLeft}>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active ? <View style={styles.radioDot} /> : null}
                    </View>
                    <View>
                      <Text style={styles.planTitle}>{p.title}</Text>
                      <Text style={styles.planTagline}>{p.tagline}</Text>
                    </View>
                  </View>
                  <View style={styles.planRight}>
                    {p.bestValue ? (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>BEST VALUE</Text>
                      </View>
                    ) : null}
                    <Text style={styles.planPrice}>{p.price}</Text>
                  </View>
                </Pressable>
              );
            })}
          </Animated.View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {isPremium ? (
          <PrimaryButton label="Done" icon="checkmark" onPress={() => navigation.goBack()} />
        ) : (
          <>
            <PrimaryButton
              label={busy ? 'Processing…' : 'Subscribe'}
              icon="sparkles"
              onPress={onSubscribe}
              disabled={busy || !activeId}
            />
            <Pressable style={styles.restore} onPress={onRestore} disabled={busy}>
              {busy ? (
                <ActivityIndicator color={colors.textSecondary} />
              ) : (
                <Text style={styles.restoreText}>Restore purchases</Text>
              )}
            </Pressable>
            <Text style={styles.legal}>
              Subscriptions renew automatically until cancelled. Manage in your store account.
            </Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  close: {
    position: 'absolute',
    top: spacing.xl,
    right: spacing.lg,
    zIndex: 10,
  },
  content: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 200, 87, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  features: {
    marginBottom: spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  featureText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  featureTitle: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  featureSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  plans: {
    gap: spacing.md,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  planActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceAlt,
  },
  planLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  radioActive: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  planTitle: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  planTagline: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  planRight: {
    alignItems: 'flex-end',
  },
  planPrice: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  badge: {
    backgroundColor: 'rgba(61, 220, 151, 0.16)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: colors.success,
  },
  activeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(61, 220, 151, 0.1)',
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.success,
  },
  activeText: {
    ...typography.body,
    color: colors.textPrimary,
    marginLeft: spacing.md,
    flex: 1,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.backgroundAlt,
    ...shadow.card,
  },
  restore: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  restoreText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  legal: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 11,
  },
});
