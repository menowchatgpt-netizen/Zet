import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { GOALS } from '@/constants/onboardingOptions';
import { palette, spacing, typography } from '@/constants/theme';
import { haptic } from '@/utils/haptics';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function GoalStep() {
  const router = useRouter();
  const value = useOnboardingStore((s) => s.draft.goal);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);

  return (
    <StepShell
      step="goal"
      title="What's your main goal?"
      subtitle="Pick the single most important one. You can refine this later."
      canContinue={!!value}
      onContinue={() => router.push('/(onboarding)/experience')}
    >
      <View style={{ gap: spacing.md }}>
        {GOALS.map((g) => {
          const selected = value === g.value;
          return (
            <Pressable
              key={g.value}
              onPress={() => {
                haptic.tap();
                setAnswer('goal', g.value);
              }}
            >
              <GlassCard accent={selected ? palette.brand : undefined} style={styles.card}>
                <View style={styles.cardInner}>
                  <Text style={styles.label}>{g.label}</Text>
                  <Text style={styles.sub}>{g.sub}</Text>
                </View>
              </GlassCard>
            </Pressable>
          );
        })}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  card: {},
  cardInner: { padding: spacing.lg, gap: 4 },
  label: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.semibold,
  },
  sub: { color: palette.textMuted, fontSize: typography.size.small },
});
