import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { COMMON_DISLIKES } from '@/constants/onboardingOptions';
import { spacing } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function DislikesStep() {
  const router = useRouter();
  const draft = useOnboardingStore((s) => s.draft);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);
  const [selected, setSelected] = useState<string[]>(draft.disliked_exercises ?? []);

  const toggle = (k: string) =>
    setSelected((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));

  return (
    <StepShell
      step="dislikes"
      title="Anything you'd rather avoid?"
      subtitle="We'll skip these in every plan. You can always change your mind."
      canContinue={true}
      onContinue={() => {
        setAnswer('disliked_exercises', selected);
        router.push('/(onboarding)/dietary');
      }}
    >
      <View style={styles.row}>
        {COMMON_DISLIKES.map((k) => (
          <Pill
            key={k}
            label={k}
            selected={selected.includes(k)}
            onPress={() => toggle(k)}
          />
        ))}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
