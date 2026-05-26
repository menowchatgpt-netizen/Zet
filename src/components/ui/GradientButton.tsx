/**
 * GradientButton — primary CTA across the app.
 * Premium press animation: scale + brightness, with haptic feedback.
 */
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { gradients, palette, radius, shadow, spacing, typography } from '@/constants/theme';
import { spring, timing } from '@/constants/animations';
import { haptic } from '@/utils/haptics';

interface Props {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'subtle';
  icon?: ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GradientButton({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  icon,
  style,
  fullWidth = true,
}: Props) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: 0.85 + 0.15 * (1 - glow.value),
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, spring.snappy);
    glow.value = withTiming(1, { duration: timing.fast });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, spring.snappy);
    glow.value = withTiming(0, { duration: timing.base });
  };
  const handlePress = () => {
    if (disabled || loading) return;
    haptic.light();
    onPress?.();
  };

  const isPrimary = variant === 'primary';
  const isGhost = variant === 'ghost';

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || loading}
      style={[
        styles.base,
        fullWidth && styles.fullWidth,
        isPrimary && shadow.glow,
        isGhost && styles.ghost,
        disabled && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {isPrimary ? (
        <LinearGradient
          colors={gradients.brand as unknown as readonly [string, string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      ) : null}
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, isGhost && styles.labelGhost]}>{label}</Text>
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fullWidth: { alignSelf: 'stretch' },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.glassStroke,
  },
  disabled: { opacity: 0.5 },
  label: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.semibold,
    letterSpacing: typography.tracking.snug,
  },
  labelGhost: { color: palette.text },
});
