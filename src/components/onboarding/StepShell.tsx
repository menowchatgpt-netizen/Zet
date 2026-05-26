/**
 * Reusable shell for every onboarding step:
 *   - Top bar with back arrow + animated progress
 *   - Question title + subtitle
 *   - Body slot
 *   - Sticky "Continue" CTA at the bottom (disabled until valid)
 */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { GradientButton, ProgressBar, ScreenContainer } from '@/components/ui';
import { palette, spacing, typography } from '@/constants/theme';
import { ONBOARDING_STEPS, type OnboardingStepKey } from '@/constants/onboardingOptions';

interface Props {
  step: OnboardingStepKey;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Disable the CTA until the user makes a valid choice. */
  canContinue: boolean;
  onContinue: () => void;
  ctaLabel?: string;
  loading?: boolean;
}

export function StepShell({
  step,
  title,
  subtitle,
  children,
  canContinue,
  onContinue,
  ctaLabel = 'Continue',
  loading,
}: Props) {
  const router = useRouter();
  const idx = ONBOARDING_STEPS.indexOf(step);
  const total = ONBOARDING_STEPS.length;
  const progress = (idx + 1) / total;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.canGoBack() && router.back()}
          hitSlop={12}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={26} color={palette.text} />
        </Pressable>
        <View style={styles.progressWrap}>
          <ProgressBar value={progress} />
          <Text style={styles.progressText}>
            {idx + 1} / {total}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeIn.duration(280)}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <View style={styles.body}>{children}</View>
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <GradientButton
          label={ctaLabel}
          onPress={onContinue}
          disabled={!canContinue || loading}
          loading={loading}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  progressWrap: { flex: 1, gap: 6 },
  progressText: {
    color: palette.textDim,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.medium,
    letterSpacing: typography.tracking.wide,
  },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: 120 },
  title: {
    color: palette.text,
    fontSize: typography.size.h2,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
    lineHeight: 38,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.size.body,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  body: { marginTop: spacing['2xl'], gap: spacing.md },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: palette.bg0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.glassStroke,
  },
});
