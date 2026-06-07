import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { colors, radius, shadow, spacing, typography } from '../theme/theme';
import PrimaryButton from './PrimaryButton';

interface Props {
  visible: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
}

/** Upsell shown when a locked premium feature is tapped. No real payment yet. */
export default function PremiumModal({ visible, title, message, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Animated.View entering={FadeIn.duration(160)} style={styles.backdrop}>
        <Animated.View entering={ZoomIn.springify().damping(14)} style={[styles.card, shadow.card]}>
          <View style={styles.iconCircle}>
            <Ionicons name="sparkles" size={34} color={colors.gold} />
          </View>
          <Text style={styles.title}>{title ?? 'Premium feature'}</Text>
          <Text style={styles.message}>
            {message ??
              'This is part of the upcoming Premium upgrade. Subscriptions are coming soon — stay tuned!'}
          </Text>
          <PrimaryButton label="Got it" icon="checkmark" onPress={onClose} style={styles.button} />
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
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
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
  message: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  button: {
    marginTop: spacing.lg,
    alignSelf: 'stretch',
  },
});
