/** Progress tab — body weight chart + recent completed sessions. */
import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard, ScreenContainer, SectionHeader } from '@/components/ui';
import { palette, spacing, typography } from '@/constants/theme';
import { queryKeys } from '@/services/queryClient';
import { progress, workouts } from '@/services/supabase';
import { formatDate } from '@/utils/formatters';
import { useAuthStore } from '@/stores/authStore';

export default function ProgressTab() {
  const userId = useAuthStore((s) => s.user?.id);

  const { data: body } = useQuery({
    enabled: !!userId,
    queryKey: queryKeys.bodyProgress(userId ?? ''),
    queryFn: () => (userId ? progress.listBody(userId, 30) : Promise.resolve([])),
  });

  const { data: completed } = useQuery({
    enabled: !!userId,
    queryKey: queryKeys.completedWorkouts(userId ?? ''),
    queryFn: () => (userId ? workouts.listCompleted(userId, 20) : Promise.resolve([])),
  });

  const latestWeight = body?.find((b) => b.weight_kg !== null)?.weight_kg ?? null;

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Track the trends, not the spikes.</Text>

        <SectionHeader title="Body" />
        <GlassCard>
          <View style={styles.bodyCard}>
            <Text style={styles.statLabel}>Latest weight</Text>
            <Text style={styles.statValue}>
              {latestWeight !== null ? `${latestWeight} kg` : '—'}
            </Text>
            <Text style={styles.statHint}>
              {body && body.length > 1
                ? `${body.length} measurements logged`
                : 'Log a measurement to see trends'}
            </Text>
          </View>
        </GlassCard>

        <SectionHeader title="Recent sessions" />
        {(completed ?? []).length === 0 ? (
          <GlassCard>
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No sessions yet</Text>
              <Text style={styles.emptySub}>
                Finish a workout and it will appear here with volume + duration.
              </Text>
            </View>
          </GlassCard>
        ) : (
          <View style={{ gap: spacing.md }}>
            {(completed ?? []).map((c) => (
              <GlassCard key={c.id}>
                <View style={styles.row}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.rowTitle}>{c.title}</Text>
                    <Text style={styles.rowMeta}>
                      {formatDate(c.completed_at)} • {Math.round(c.duration_sec / 60)} min •{' '}
                      {Math.round(c.total_volume_kg)} kg total
                    </Text>
                  </View>
                </View>
              </GlassCard>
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
  bodyCard: { padding: spacing.xl, gap: 6 },
  statLabel: {
    color: palette.textMuted,
    fontSize: typography.size.small,
    fontWeight: typography.weight.medium,
    letterSpacing: typography.tracking.wider,
    textTransform: 'uppercase',
  },
  statValue: {
    color: palette.text,
    fontSize: typography.size.h1,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
  },
  statHint: { color: palette.textMuted, fontSize: typography.size.small },
  empty: { padding: spacing.xl, alignItems: 'center', gap: spacing.sm },
  emptyTitle: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.semibold,
  },
  emptySub: { color: palette.textMuted, fontSize: typography.size.small, textAlign: 'center' },
  row: { flexDirection: 'row', padding: spacing.lg, alignItems: 'center' },
  rowTitle: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.semibold,
  },
  rowMeta: { color: palette.textMuted, fontSize: typography.size.small },
});
