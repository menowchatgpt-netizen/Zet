/**
 * Pill — single-select / multi-select chip used heavily in onboarding.
 */
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { palette, radius, spacing, typography } from '@/constants/theme';
import { spring } from '@/constants/animations';
import { haptic } from '@/utils/haptics';

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Pill({ label, selected, onPress, disabled }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPressIn={() => (scale.value = withSpring(0.95, spring.snappy))}
      onPressOut={() => (scale.value = withSpring(1, spring.snappy))}
      onPress={() => {
        if (disabled) return;
        haptic.tap();
        onPress?.();
      }}
      style={[
        styles.base,
        animatedStyle,
        selected ? styles.selected : styles.unselected,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  unselected: {
    backgroundColor: palette.bg2,
    borderColor: palette.glassStroke,
  },
  selected: {
    backgroundColor: 'rgba(124, 92, 255, 0.16)',
    borderColor: palette.brand,
  },
  disabled: { opacity: 0.4 },
  label: {
    color: palette.textMuted,
    fontSize: typography.size.body,
    fontWeight: typography.weight.medium,
  },
  labelSelected: {
    color: palette.text,
    fontWeight: typography.weight.semibold,
  },
});
