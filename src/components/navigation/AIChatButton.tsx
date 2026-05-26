/**
 * AIChatButton — the elevated, glowing center button in the bottom navbar.
 * This is the most "premium" interactive element in the app, so we
 * give it real love: continuous breathing glow, scale-on-press, haptic.
 */
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { gradients, palette, shadow } from '@/constants/theme';
import { spring } from '@/constants/animations';
import { haptic } from '@/utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  onPress?: () => void;
  focused?: boolean;
}

export function AIChatButton({ onPress, focused }: Props) {
  const scale = useSharedValue(1);
  const breath = useSharedValue(0);

  useEffect(() => {
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1600 }),
        withTiming(0, { duration: 1600 }),
      ),
      -1,
      false,
    );
  }, [breath]);

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + 0.45 * breath.value,
    transform: [{ scale: 1 + 0.08 * breath.value }],
  }));

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <Animated.View style={[styles.glow, glowStyle]} pointerEvents="none" />
      <AnimatedPressable
        onPressIn={() => (scale.value = withSpring(0.92, spring.snappy))}
        onPressOut={() => (scale.value = withSpring(1, spring.snappy))}
        onPress={() => {
          haptic.medium();
          onPress?.();
        }}
        style={[styles.button, buttonStyle, focused && styles.focused]}
      >
        <LinearGradient
          colors={gradients.brand as unknown as readonly [string, string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <Ionicons name="sparkles" size={26} color="#ffffff" />
      </AnimatedPressable>
    </View>
  );
}

const SIZE = 64;

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -SIZE / 2 - 4, // float above the tab bar
  },
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: palette.bg0,
    ...shadow.glow,
  },
  glow: {
    position: 'absolute',
    width: SIZE * 1.6,
    height: SIZE * 1.6,
    borderRadius: SIZE,
    backgroundColor: palette.brand,
    opacity: 0.4,
  },
  focused: {
    borderColor: palette.brand2,
  },
});
