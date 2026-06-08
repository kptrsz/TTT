import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/theme';

interface Props {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  /** Render as an unlocked (owned) feature instead of a locked teaser. */
  unlocked?: boolean;
}

/**
 * A row teasing a premium feature. Greyed-out + locked by default (tapping
 * surfaces the paywall); when `unlocked`, it reads as an owned feature.
 */
export default function LockedOption({ title, subtitle, icon, onPress, unlocked }: Props) {
  const handlePress = () => {
    if (unlocked) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={unlocked}
      style={({ pressed }) => [
        styles.container,
        unlocked && styles.containerUnlocked,
        pressed && !unlocked && styles.pressed,
      ]}
    >
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={22} color={unlocked ? colors.accent : colors.textMuted} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, unlocked && styles.titleUnlocked]}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {unlocked ? (
        <View style={[styles.badge, styles.badgeUnlocked]}>
          <Ionicons name="checkmark-circle" size={12} color={colors.success} />
          <Text style={[styles.badgeText, styles.badgeTextUnlocked]}>Unlocked</Text>
        </View>
      ) : (
        <View style={styles.badge}>
          <Ionicons name="lock-closed" size={12} color={colors.gold} />
          <Text style={styles.badgeText}>Premium</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  containerUnlocked: {
    borderStyle: 'solid',
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  text: {
    flex: 1,
  },
  title: {
    ...typography.subheading,
    color: colors.textSecondary,
  },
  titleUnlocked: {
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 200, 87, 0.12)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeUnlocked: {
    backgroundColor: 'rgba(61, 220, 151, 0.12)',
  },
  badgeText: {
    ...typography.caption,
    color: colors.gold,
    marginLeft: 4,
  },
  badgeTextUnlocked: {
    color: colors.success,
  },
});
