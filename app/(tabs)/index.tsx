/** Home — daily workout hero, stats, and quick actions. */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DailyWorkoutCard } from '@/components/home/DailyWorkoutCard';
import { StreakCard } from '@/components/home/StreakCard';
import { GlassCard, ScreenContainer, SectionHeader } from '@/components/ui';
import { palette, spacing, typography } from '@/constants/theme';
import { useOnboardingAnswers } from '@/hooks/useOnboardingAnswers';
import { useAuthStore } from '@/stores/authStore';

export default function Home() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const { data: answers } = useOnboardingAnswers();

  const greeting = greetByTime();
  const firstName = profile?.full_name?.split(' ')[0] ?? 'Athlete';

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(360)}>
          <Text style={styles.eyebrow}>{greeting}</Text>
          <Text style={styles.heading}>{firstName},{'\n'}let's move.</Text>
        </Animated.View>

        <View style={{ marginTop: spacing.xl }}>
          <StreakCard
            days={3}
            weekly={2}
            weeklyTarget={answers?.days_per_week ?? 4}
          />
        </View>

        <SectionHeader title="Today's session" />
        <DailyWorkoutCard
          title={titleForGoal(answers?.goal)}
          focus={answers ? `${capitalize(answers.style)} • ${answers.experience}` : 'Smart full-body'}
          estimatedMinutes={45}
          exerciseCount={6}
          onStart={() => router.push('/(tabs)/workouts')}
          onGenerate={() => router.push('/(tabs)/ai-chat')}
        />

        <SectionHeader title="Quick start" />
        <View style={styles.grid}>
          <QuickAction
            icon="flash"
            label="Quick HIIT"
            onPress={() => router.push('/(tabs)/ai-chat')}
          />
          <QuickAction
            icon="walk"
            label="Mobility"
            onPress={() => router.push('/(tabs)/ai-chat')}
          />
          <QuickAction
            icon="sparkles"
            label="Generate plan"
            onPress={() => router.push('/(tabs)/ai-chat')}
          />
          <QuickAction
            icon="trending-up"
            label="Progress"
            onPress={() => router.push('/(tabs)/progress')}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.quickWrap}>
      <GlassCard>
        <View style={styles.quickInner}>
          <Ionicons name={icon} size={22} color={palette.brand2} />
          <Text style={styles.quickLabel}>{label}</Text>
        </View>
      </GlassCard>
    </Pressable>
  );
}

function greetByTime(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Late night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function titleForGoal(goal?: string | null): string {
  switch (goal) {
    case 'lose_fat': return 'Conditioning circuit';
    case 'build_muscle': return 'Hypertrophy push';
    case 'gain_strength': return 'Heavy lower body';
    case 'improve_endurance': return 'Endurance ladder';
    case 'athletic_performance': return 'Power & agility';
    default: return 'Smart full-body';
  }
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: 120 },
  eyebrow: {
    color: palette.brand2,
    fontSize: typography.size.small,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.wider,
  },
  heading: {
    color: palette.text,
    fontSize: typography.size.hero,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
    lineHeight: 50,
    marginTop: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickWrap: { flexBasis: '48%' },
  quickInner: {
    padding: spacing.lg,
    gap: spacing.sm,
    minHeight: 90,
    justifyContent: 'space-between',
  },
  quickLabel: {
    color: palette.text,
    fontSize: typography.size.body,
    fontWeight: typography.weight.semibold,
  },
});
