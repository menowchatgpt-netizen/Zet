import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { GENDERS } from '@/constants/onboardingOptions';
import { spacing } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function GenderStep() {
  const router = useRouter();
  const value = useOnboardingStore((s) => s.draft.gender);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);

  return (
    <StepShell
      step="gender"
      title="What's your gender?"
      subtitle="We use this only to tune calorie and recovery estimates."
      canContinue={!!value}
      onContinue={() => router.push('/(onboarding)/age')}
    >
      <View style={styles.row}>
        {GENDERS.map((g) => (
          <Pill
            key={g.value}
            label={g.label}
            selected={value === g.value}
            onPress={() => setAnswer('gender', g.value)}
          />
        ))}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
