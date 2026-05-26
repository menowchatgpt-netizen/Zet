/**
 * Zet — Design System
 *
 * A single source of truth for the app's visual language.
 * Premium dark, glassmorphism, neon-violet accent, luxury minimal.
 *
 * Inspired by: Linear, Apple Fitness, Robinhood Gold, Arc Browser.
 */

export const palette = {
  // Backgrounds — multi-layer near-black for depth
  black: '#000000',
  bg0: '#05060A', // app root
  bg1: '#0B0D14', // raised surfaces
  bg2: '#11141C', // cards
  bg3: '#181C26', // inputs / borders

  // Text
  text: '#F5F6FA',
  textMuted: '#A2A6B5',
  textDim: '#6B6F80',

  // Brand — neon violet → electric blue (futuristic AI vibe)
  brand: '#7C5CFF',
  brand2: '#5AA0FF',
  brand3: '#22D3EE',

  // Semantic
  success: '#34E0A1',
  warning: '#FFB547',
  danger: '#FF5C7A',

  // Glass
  glassStroke: 'rgba(255,255,255,0.08)',
  glassFill: 'rgba(255,255,255,0.04)',
  glassFillStrong: 'rgba(255,255,255,0.07)',
} as const;

export const gradients = {
  /** Primary brand gradient — used on AI button & primary CTAs */
  brand: ['#7C5CFF', '#5AA0FF', '#22D3EE'] as const,
  /** Subtle hero gradient for screen backdrops */
  hero: ['#0B0D14', '#0E1118', '#05060A'] as const,
  /** Glass card overlay */
  glass: ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)'] as const,
  /** Streak / fire */
  fire: ['#FF8A3D', '#FF5C7A'] as const,
  /** Recovery / cool */
  recovery: ['#22D3EE', '#5AA0FF'] as const,
  /** Danger */
  danger: ['#FF5C7A', '#B23A56'] as const,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 48,
  '5xl': 64,
} as const;

export const typography = {
  // Font families — system stack; swap to Inter / SF Pro Display when bundling
  display: 'System',
  body: 'System',

  // Sizes
  size: {
    caption: 11,
    micro: 12,
    small: 13,
    body: 15,
    callout: 17,
    title: 20,
    h3: 24,
    h2: 30,
    h1: 36,
    hero: 44,
  },
  // Weights as platform-friendly strings
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    black: '800' as const,
  },
  // Letter spacing for that premium tightened look
  tracking: {
    tight: -0.6,
    snug: -0.3,
    normal: 0,
    wide: 0.4,
    wider: 1.2,
  },
} as const;

export const shadow = {
  /** Soft elevation for glass cards */
  glass: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 8,
  },
  /** Glow for primary brand surfaces */
  glow: {
    shadowColor: '#7C5CFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 28,
    elevation: 12,
  },
} as const;

export const theme = {
  palette,
  gradients,
  radius,
  spacing,
  typography,
  shadow,
} as const;

export type Theme = typeof theme;
