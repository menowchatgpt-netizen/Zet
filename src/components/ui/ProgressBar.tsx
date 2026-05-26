/** Smooth animated progress bar — used in onboarding and rest timers. */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

import { gradients, palette, radius } from '@/constants/theme';
import { easing, timing } from '@/constants/animations';

interface Props {
  /** 0..1 */
  value: number;
  height?: number;
}

export function ProgressBar({ value, height = 6 }: Props) {
  const v = useSharedValue(0);

  useEffect(() => {
    v.value = withTiming(Math.max(0, Math.min(1, value)), {
      duration: timing.slow,
      easing: easing.standard,
    });
  }, [v, value]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${v.value * 100}%`,
  }));

  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, fillStyle]}>
        <LinearGradient
          colors={gradients.brand as unknown as readonly [string, string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFillObject}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: palette.bg3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
