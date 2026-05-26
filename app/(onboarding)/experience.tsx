import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { EXPERIENCE } from '@/constants/onboardingOptions';
import { palette, spacing, typography } from '@/constants/theme';
import { haptic } from '@/utils/haptics';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function ExperienceStep() {
  const router = useRouter();
  const value = useOnboardingStore((s) => s.draft.experience);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);

  return (
    <StepShell
      step="experience"
      title="How experienced are you?"
      subtitle="We use this to cap exercise difficulty so you don't hurt yourself."
      canContinue={!!value}
      onContinue={() => router.push('/(onboarding)/injuries')}
    >
      <View style={{ gap: spacing.md }}>
        {EXPERIENCE.map((g) => {
          const selected = value === g.value;
          return (
            <Pressable
              key={g.value}
              onPress={() => {
                haptic.tap();
                setAnswer('experience', g.value);
              }}
            >
              <GlassCard accent={selected ? palette.brand : undefined}>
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
  cardInner: { padding: spacing.lg, gap: 4 },
  label: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.semibold,
  },
  sub: { color: palette.textMuted, fontSize: typography.size.small },
});
