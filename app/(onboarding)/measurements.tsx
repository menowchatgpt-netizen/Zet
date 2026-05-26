import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PremiumInput, Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { spacing } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function MeasurementsStep() {
  const router = useRouter();
  const draft = useOnboardingStore((s) => s.draft);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);
  const [units, setUnits] = useState<'metric' | 'imperial'>(draft.units ?? 'metric');
  const [height, setHeight] = useState(draft.height_cm ? String(draft.height_cm) : '');
  const [weight, setWeight] = useState(draft.weight_kg ? String(draft.weight_kg) : '');

  const heightNum = parseFloat(height);
  const weightNum = parseFloat(weight);
  const valid = heightNum > 80 && heightNum < 260 && weightNum > 25 && weightNum < 400;

  return (
    <StepShell
      step="measurements"
      title="Height & weight"
      subtitle="Used for calorie and progression math. Stored privately."
      canContinue={valid}
      onContinue={() => {
        // Always store metric internally; convert if user picked imperial
        const heightCm = units === 'metric' ? heightNum : heightNum * 2.54;
        const weightKg = units === 'metric' ? weightNum : weightNum / 2.2046226218;
        setAnswer('height_cm', Math.round(heightCm * 10) / 10);
        setAnswer('weight_kg', Math.round(weightKg * 10) / 10);
        setAnswer('units', units);
        router.push('/(onboarding)/goal');
      }}
    >
      <View style={styles.row}>
        <Pill label="Metric (cm/kg)" selected={units === 'metric'} onPress={() => setUnits('metric')} />
        <Pill label="Imperial (in/lb)" selected={units === 'imperial'} onPress={() => setUnits('imperial')} />
      </View>

      <PremiumInput
        label={units === 'metric' ? 'Height (cm)' : 'Height (in)'}
        value={height}
        onChangeText={setHeight}
        keyboardType="numeric"
        placeholder={units === 'metric' ? '178' : '70'}
      />
      <PremiumInput
        label={units === 'metric' ? 'Weight (kg)' : 'Weight (lb)'}
        value={weight}
        onChangeText={setWeight}
        keyboardType="numeric"
        placeholder={units === 'metric' ? '78' : '170'}
      />
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
