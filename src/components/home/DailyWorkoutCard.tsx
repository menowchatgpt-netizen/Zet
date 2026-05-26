/** The "Today's workout" hero card on Home. */
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/ui';
import { palette, radius, spacing, typography } from '@/constants/theme';

interface Props {
  title: string;
  focus: string;
  estimatedMinutes: number;
  exerciseCount: number;
  onStart?: () => void;
  onGenerate?: () => void;
}

export function DailyWorkoutCard({
  title,
  focus,
  estimatedMinutes,
  exerciseCount,
  onStart,
  onGenerate,
}: Props) {
  return (
    <GlassCard>
      <View style={styles.body}>
        <Text style={styles.eyebrow}>TODAY</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.focus}>{focus}</Text>

        <View style={styles.meta}>
          <Meta icon="time" text={`${estimatedMinutes} min`} />
          <Meta icon="barbell" text={`${exerciseCount} exercises`} />
        </View>

        <View style={styles.actions}>
          <Pressable onPress={onStart} style={[styles.btn, styles.btnPrimary]}>
            <Ionicons name="play" size={14} color={palette.bg0} />
            <Text style={styles.btnPrimaryText}>Start</Text>
          </Pressable>
          <Pressable onPress={onGenerate} style={[styles.btn, styles.btnGhost]}>
            <Ionicons name="sparkles-outline" size={14} color={palette.text} />
            <Text style={styles.btnGhostText}>Regenerate</Text>
          </Pressable>
        </View>
      </View>
    </GlassCard>
  );
}

const Meta = ({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) => (
  <View style={styles.metaItem}>
    <Ionicons name={icon} size={14} color={palette.textMuted} />
    <Text style={styles.metaText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  body: { padding: spacing.xl, gap: 4 },
  eyebrow: {
    color: palette.brand2,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.wider,
  },
  title: {
    color: palette.text,
    fontSize: typography.size.h3,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
    marginTop: 4,
  },
  focus: { color: palette.textMuted, fontSize: typography.size.body },
  meta: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: palette.textMuted, fontSize: typography.size.small },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  btnPrimary: { backgroundColor: palette.text },
  btnPrimaryText: {
    color: palette.bg0,
    fontWeight: typography.weight.semibold,
    fontSize: typography.size.small,
  },
  btnGhost: { backgroundColor: palette.bg3 },
  btnGhostText: {
    color: palette.text,
    fontWeight: typography.weight.semibold,
    fontSize: typography.size.small,
  },
});
