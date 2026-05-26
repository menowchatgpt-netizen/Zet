import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { LOCATIONS } from '@/constants/onboardingOptions';
import { spacing } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function LocationStep() {
  const router = useRouter();
  const value = useOnboardingStore((s) => s.draft.location);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);

  return (
    <StepShell
      step="location"
      title="Where do you train?"
      canContinue={!!value}
      onContinue={() => router.push('/(onboarding)/frequency')}
    >
      <View style={styles.row}>
        {LOCATIONS.map((l) => (
          <Pill
            key={l.value}
            label={l.label}
            selected={value === l.value}
            onPress={() => setAnswer('location', l.value)}
          />
        ))}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
