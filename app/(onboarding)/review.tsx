/**
 * Final review step — saves draft to Supabase and flips profiles.onboarded=true.
 * The RouteGuard then redirects to /(tabs).
 */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/ui';
import { StepShell } from '@/components/onboarding/StepShell';
import { palette, spacing, typography } from '@/constants/theme';
import { profiles } from '@/services/supabase';
import { isOnboardingComplete, useOnboardingStore } from '@/stores/onboardingStore';
import { useAuthStore } from '@/stores/authStore';

export default function ReviewStep() {
  const router = useRouter();
  const draft = useOnboardingStore((s) => s.draft);
  const reset = useOnboardingStore((s) => s.reset);
  const user = useAuthStore((s) => s.user);
  const setProfile = useAuthStore((s) => s.setProfile);
  const profile = useAuthStore((s) => s.profile);
  const [loading, setLoading] = useState(false);

  const summary: { label: string; value: string }[] = [
    { label: 'Goal', value: draft.goal ?? '—' },
    { label: 'Experience', value: draft.experience ?? '—' },
    { label: 'Days / week', value: draft.days_per_week ? String(draft.days_per_week) : '—' },
    { label: 'Style', value: draft.style ?? '—' },
    { label: 'Location', value: draft.location ?? '—' },
    { label: 'Equipment', value: (draft.equipment ?? []).join(', ') || '—' },
    { label: 'Injuries', value: (draft.injuries ?? []).join(', ') || 'None' },
    { label: 'Avoid', value: (draft.disliked_exercises ?? []).join(', ') || 'None' },
  ];

  const submit = async () => {
    if (!user) {
      Alert.alert('Not signed in', 'Please sign in again.');
      return;
    }
    if (!isOnboardingComplete(draft)) {
      Alert.alert('Missing answers', 'Please go back and complete each step.');
      return;
    }
    try {
      setLoading(true);
      await profiles.saveOnboarding(user.id, draft);
      reset();
      if (profile) setProfile({ ...profile, onboarded: true, units: draft.units });
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert('Could not save', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepShell
      step="review"
      title="Looks good?"
      subtitle="Review your blueprint. You can always edit it later in Profile."
      canContinue={!loading}
      onContinue={submit}
      ctaLabel={loading ? 'Saving…' : 'Build my plan'}
      loading={loading}
    >
      <GlassCard>
        <View style={styles.list}>
          {summary.map((row) => (
            <View key={row.label} style={styles.row}>
              <Text style={styles.label}>{row.label}</Text>
              <Text style={styles.value} numberOfLines={2}>
                {row.value}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>

      <View style={styles.note}>
        <Ionicons name="lock-closed" size={14} color={palette.brand2} />
        <Text style={styles.noteText}>
          Your data is private. Only you can see it, encrypted in transit and at rest.
        </Text>
      </View>
    </StepShell>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg },
  label: {
    color: palette.textMuted,
    fontSize: typography.size.small,
    flexShrink: 0,
    minWidth: 100,
  },
  value: {
    color: palette.text,
    fontSize: typography.size.body,
    fontWeight: typography.weight.medium,
    textAlign: 'right',
    flex: 1,
    textTransform: 'capitalize',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  noteText: { color: palette.textMuted, fontSize: typography.size.small, flex: 1 },
});
