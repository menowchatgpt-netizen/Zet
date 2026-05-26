import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { INJURIES, INJURY_LABELS } from '@/constants/onboardingOptions';
import { spacing } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function InjuriesStep() {
  const router = useRouter();
  const draft = useOnboardingStore((s) => s.draft);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);
  const [selected, setSelected] = useState<string[]>(draft.injuries ?? []);
  const [none, setNone] = useState((draft.injuries ?? []).length === 0);

  const toggle = (key: string) => {
    setNone(false);
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  return (
    <StepShell
      step="injuries"
      title="Any injuries we should respect?"
      subtitle="Select all that apply. We'll filter unsafe exercises automatically."
      canContinue={true}
      onContinue={() => {
        setAnswer('injuries', none ? [] : selected);
        router.push('/(onboarding)/equipment');
      }}
    >
      <View style={styles.row}>
        <Pill
          label="No injuries"
          selected={none}
          onPress={() => {
            setNone(true);
            setSelected([]);
          }}
        />
        {INJURIES.map((k) => (
          <Pill
            key={k}
            label={INJURY_LABELS[k] ?? k}
            selected={!none && selected.includes(k)}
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
