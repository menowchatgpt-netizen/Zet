/**
 * GlassCard — frosted, slightly raised surface used across the app.
 * Uses BlurView on iOS where it's beautiful; gracefully falls back to
 * a tinted layer on Android (BlurView there is heavy and inconsistent).
 */
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { gradients, palette, radius, shadow } from '@/constants/theme';

interface Props {
  children?: ReactNode;
  style?: ViewStyle | ViewStyle[];
  /** Accent border color — useful for selected states. */
  accent?: string;
  /** Disable blur (cheaper render). */
  flat?: boolean;
  intensity?: number;
}

export function GlassCard({ children, style, accent, flat, intensity = 24 }: Props) {
  const borderColor = accent ?? palette.glassStroke;

  return (
    <View style={[styles.shadow, style]}>
      <View style={[styles.clip, { borderColor }]}>
        {Platform.OS === 'ios' && !flat ? (
          <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFillObject} />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, styles.androidFill]} />
        )}
        <LinearGradient
          colors={gradients.glass as unknown as readonly [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.content}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { ...shadow.glass },
  clip: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: palette.bg2,
  },
  androidFill: {
    backgroundColor: palette.bg2,
  },
  content: { padding: 0 },
});
