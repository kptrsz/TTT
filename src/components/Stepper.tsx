import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/theme';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Display the value with this formatter (e.g. "5 × 5"). */
  format?: (value: number) => string;
  /** Called when the user tries to step beyond `max` (used for premium teasers). */
  onExceedMax?: () => void;
  hint?: string;
}

export default function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  format,
  onExceedMax,
  hint,
}: Props) {
  const step = (delta: number) => {
    const next = value + delta;
    if (next > max) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      onExceedMax?.();
      return;
    }
    if (next < min) return;
    Haptics.selectionAsync();
    onChange(next);
  };

  const atMin = value <= min;
  // When onExceedMax is provided we keep the "+" tappable so it can trigger the teaser.
  const plusDisabled = value >= max && !onExceedMax;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={styles.controls}>
        <StepButton icon="remove" onPress={() => step(-1)} disabled={atMin} />
        <Text style={styles.value}>{format ? format(value) : value}</Text>
        <StepButton icon="add" onPress={() => step(1)} disabled={plusDisabled} />
      </View>
    </View>
  );
}

function StepButton({
  icon,
  onPress,
  disabled,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.stepButton,
        pressed && !disabled && styles.stepButtonPressed,
        disabled && styles.stepButtonDisabled,
      ]}
    >
      <Ionicons name={icon} size={22} color={disabled ? colors.textMuted : colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonPressed: {
    backgroundColor: colors.accentSoft,
  },
  stepButtonDisabled: {
    opacity: 0.4,
  },
  value: {
    ...typography.heading,
    color: colors.textPrimary,
    minWidth: 90,
    textAlign: 'center',
  },
});
