import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PremiumInput } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { palette, spacing, typography } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function AgeStep() {
  const router = useRouter();
  const value = useOnboardingStore((s) => s.draft.age);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);
  const [text, setText] = useState(value ? String(value) : '');

  const parsed = parseInt(text, 10);
  const valid = parsed >= 13 && parsed <= 100;

  return (
    <StepShell
      step="age"
      title="How old are you?"
      subtitle="We tailor intensity, recovery and progression to your age."
      canContinue={valid}
      onContinue={() => {
        setAnswer('age', parsed);
        router.push('/(onboarding)/measurements');
      }}
    >
      <View style={styles.row}>
        <PremiumInput
          value={text}
          onChangeText={setText}
          keyboardType="number-pad"
          placeholder="e.g. 28"
          maxLength={3}
          style={styles.bigInput}
        />
        <Text style={styles.unit}>years</Text>
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md },
  bigInput: { fontSize: typography.size.h2, fontWeight: typography.weight.semibold },
  unit: {
    color: palette.textMuted,
    fontSize: typography.size.callout,
    paddingBottom: spacing.md,
  },
});
