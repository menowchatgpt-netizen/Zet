import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { EQUIPMENT } from '@/constants/onboardingOptions';
import { spacing } from '@/constants/theme';
import type { Equipment } from '@/types/user';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function EquipmentStep() {
  const router = useRouter();
  const draft = useOnboardingStore((s) => s.draft);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);
  const [selected, setSelected] = useState<Equipment[]>(draft.equipment ?? []);

  const toggle = (k: Equipment) =>
    setSelected((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));

  return (
    <StepShell
      step="equipment"
      title="What gear do you have?"
      subtitle="Pick everything available. We'll only program exercises you can actually do."
      canContinue={selected.length > 0}
      onContinue={() => {
        setAnswer('equipment', selected);
        router.push('/(onboarding)/location');
      }}
    >
      <View style={styles.row}>
        {EQUIPMENT.map((e) => (
          <Pill
            key={e.value}
            label={e.label}
            selected={selected.includes(e.value)}
            onPress={() => toggle(e.value)}
          />
        ))}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
