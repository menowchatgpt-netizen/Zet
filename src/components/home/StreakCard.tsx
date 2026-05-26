/** Streak count + flame icon — calmer than competitor apps, no gimmicks. */
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/ui';
import { gradients, palette, radius, spacing, typography } from '@/constants/theme';

interface Props {
  days: number;
  weekly: number;
  weeklyTarget: number;
}

export function StreakCard({ days, weekly, weeklyTarget }: Props) {
  return (
    <GlassCard>
      <View style={styles.row}>
        <LinearGradient
          colors={gradients.fire as unknown as readonly [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.icon}
        >
          <Ionicons name="flame" size={20} color="#fff" />
        </LinearGradient>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.title}>{days}-day streak</Text>
          <Text style={styles.sub}>
            {weekly} of {weeklyTarget} sessions this week
          </Text>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.bold,
  },
  sub: { color: palette.textMuted, fontSize: typography.size.small },
});
