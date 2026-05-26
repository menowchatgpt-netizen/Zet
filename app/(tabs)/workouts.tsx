/** Workouts tab — list of saved/recent + Generate CTA. */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard, GradientButton, ScreenContainer, SectionHeader } from '@/components/ui';
import { palette, spacing, typography } from '@/constants/theme';
import { queryKeys } from '@/services/queryClient';
import { workouts } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';

export default function WorkoutsTab() {
  const router = useRouter();
  const userId = useAuthStore((s) => s.user?.id);

  const { data: history } = useQuery({
    enabled: !!userId,
    queryKey: queryKeys.workoutHistory(userId ?? ''),
    queryFn: () => (userId ? workouts.listHistory(userId) : Promise.resolve([])),
  });

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Workouts</Text>
        <Text style={styles.subtitle}>
          Your saved AI plans and quick presets.
        </Text>

        <View style={{ marginTop: spacing.xl }}>
          <GradientButton
            label="Generate new workout"
            onPress={() => router.push('/(tabs)/ai-chat')}
            icon={<Ionicons name="sparkles" size={16} color="#fff" />}
          />
        </View>

        <SectionHeader title="Recent" />

        {(history ?? []).length === 0 ? (
          <GlassCard>
            <View style={styles.empty}>
              <Ionicons name="barbell-outline" size={28} color={palette.textMuted} />
              <Text style={styles.emptyTitle}>No workouts yet</Text>
              <Text style={styles.emptySub}>
                Ask your coach for a plan and it will land right here.
              </Text>
            </View>
          </GlassCard>
        ) : (
          <View style={{ gap: spacing.md }}>
            {(history ?? []).map((w) => (
              <Pressable key={w.id} onPress={() => router.push('/(tabs)/ai-chat')}>
                <GlassCard>
                  <View style={styles.row}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.rowTitle}>{w.title}</Text>
                      <Text style={styles.rowMeta}>
                        {w.focus} • {w.estimated_minutes} min • {w.exercises.length} exercises
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={palette.textMuted} />
                  </View>
                </GlassCard>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: 120 },
  title: {
    color: palette.text,
    fontSize: typography.size.h1,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.size.callout,
    marginTop: spacing.sm,
  },
  empty: { padding: spacing.xl, alignItems: 'center', gap: spacing.sm },
  emptyTitle: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.semibold,
  },
  emptySub: {
    color: palette.textMuted,
    fontSize: typography.size.small,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  rowTitle: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.semibold,
  },
  rowMeta: { color: palette.textMuted, fontSize: typography.size.small },
});
