import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, spacing, typography } from '@/constants/theme';

interface Props {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, subtitle, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={12}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginTop: spacing['2xl'],
    marginBottom: spacing.md,
  },
  left: { flex: 1 },
  title: {
    color: palette.text,
    fontSize: typography.size.title,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.size.small,
    marginTop: 2,
  },
  action: {
    color: palette.brand2,
    fontSize: typography.size.small,
    fontWeight: typography.weight.semibold,
  },
});
