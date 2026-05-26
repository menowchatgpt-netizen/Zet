/**
 * PremiumInput — animated underline + soft glass background.
 * Used in auth and profile editing.
 */
import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
  Text,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';

import { palette, radius, spacing, typography } from '@/constants/theme';
import { timing } from '@/constants/animations';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
}

export function PremiumInput({ label, error, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const v = useSharedValue(0);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      v.value,
      [0, 1],
      [palette.glassStroke, palette.brand],
    ),
  }));

  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Animated.View style={[styles.box, borderStyle]}>
        <TextInput
          {...rest}
          placeholderTextColor={palette.textDim}
          style={[styles.input, rest.style]}
          onFocus={(e) => {
            setFocused(true);
            v.value = withTiming(1, { duration: timing.fast });
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            v.value = withTiming(0, { duration: timing.fast });
            rest.onBlur?.(e);
          }}
          selectionColor={palette.brand}
        />
      </Animated.View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: {
    color: palette.textMuted,
    fontSize: typography.size.small,
    fontWeight: typography.weight.medium,
    letterSpacing: typography.tracking.wide,
    textTransform: 'uppercase',
  },
  box: {
    borderRadius: radius.md,
    backgroundColor: palette.bg1,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  input: {
    color: palette.text,
    fontSize: typography.size.callout,
    fontWeight: typography.weight.medium,
  },
  error: {
    color: palette.danger,
    fontSize: typography.size.small,
  },
});
