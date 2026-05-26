/**
 * Animation timing & easing presets — keep every motion in the app
 * consistent and "Apple-smooth".
 *
 * Use with react-native-reanimated `withTiming` / `withSpring`.
 */

import { Easing } from 'react-native-reanimated';

export const timing = {
  fast: 180,
  base: 240,
  slow: 360,
  hero: 520,
} as const;

export const easing = {
  // iOS-like ease — sharp out, gentle settle
  standard: Easing.bezier(0.32, 0.72, 0, 1),
  // For entrances
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  // For exits
  exit: Easing.bezier(0.4, 0, 1, 1),
  // For subtle UI feedback
  subtle: Easing.bezier(0.25, 0.1, 0.25, 1),
} as const;

export const spring = {
  // Soft, premium spring — minimal overshoot
  smooth: { damping: 18, stiffness: 180, mass: 1 },
  // Snappier for buttons
  snappy: { damping: 15, stiffness: 260, mass: 0.9 },
  // Hero entrances
  heroic: { damping: 22, stiffness: 140, mass: 1.1 },
} as const;
