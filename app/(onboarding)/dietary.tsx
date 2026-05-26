import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { DIETARY } from '@/constants/onboardingOptions';
import { spacing } from '@/constants/theme';
import type { DietaryPreference } from '@/types/user';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function DietaryStep() {
  const router = useRouter();
  const draft = useOnboardingStore((s) => s.draft);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);
  const [selected, setSelected] = useState<DietaryPreference[]>(draft.dietary ?? []);

  const toggle = (k: DietaryPreference) =>
    setSelected((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));

  return (
    <StepShell
      step="dietary"
      title="Dietary preferences?"
      subtitle="Used for nutrition tips later. Pick all that apply."
      canContinue={selected.length > 0}
      onContinue={() => {
        setAnswer('dietary', selected);
        router.push('/(onboarding)/review');
      }}
    >
      <View style={styles.row}>
        {DIETARY.map((d) => (
          <Pill
            key={d.value}
            label={d.label}
            selected={selected.includes(d.value)}
            onPress={() => toggle(d.value)}
          />
        ))}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
