import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { STYLES } from '@/constants/onboardingOptions';
import { spacing } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

export default function StyleStep() {
  const router = useRouter();
  const value = useOnboardingStore((s) => s.draft.style);
  const setAnswer = useOnboardingStore((s) => s.setAnswer);

  return (
    <StepShell
      step="style"
      title="Preferred style?"
      subtitle="What kind of training feels best to you?"
      canContinue={!!value}
      onContinue={() => router.push('/(onboarding)/dislikes')}
    >
      <View style={styles.row}>
        {STYLES.map((s) => (
          <Pill
            key={s.value}
            label={s.label}
            selected={value === s.value}
            onPress={() => setAnswer('style', s.value)}
          />
        ))}
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
