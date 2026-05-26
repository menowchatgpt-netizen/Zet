import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { spacing } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function FrequencyStep() {
  const router = useRouter();
  const value = useOnboardingStore((s) => s.draft.days_per_week);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);

  return (
    <StepShell
      step="frequency"
      title="How many days per week?"
      subtitle="Be honest — consistency beats heroic schedules."
      canContinue={!!value}
      onContinue={() => router.push('/(onboarding)/style')}
    >
      <View style={styles.row}>
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <Pill
            key={n}
            label={`${n} ${n === 1 ? 'day' : 'days'}`}
            selected={value === n}
            onPress={() => setAnswer('days_per_week', n)}
          />
        ))}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
