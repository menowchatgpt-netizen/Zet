/**
 * Centralized onboarding options. Imported by each step screen.
 * Keep labels short — they render as Pills.
 */

import type {
  DietaryPreference,
  Equipment,
  ExperienceLevel,
  FitnessGoal,
  Gender,
  WorkoutLocation,
  WorkoutStyle,
} from '@/types/user';

export const GENDERS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export const GOALS: { value: FitnessGoal; label: string; sub: string }[] = [
  { value: 'lose_fat', label: 'Lose fat', sub: 'Cut weight, reveal definition' },
  { value: 'build_muscle', label: 'Build muscle', sub: 'Hypertrophy and aesthetics' },
  { value: 'gain_strength', label: 'Gain strength', sub: 'Heavier lifts, lower reps' },
  { value: 'improve_endurance', label: 'Endurance', sub: 'Cardio capacity, stamina' },
  { value: 'general_fitness', label: 'Stay fit', sub: 'Balanced general health' },
  { value: 'athletic_performance', label: 'Athletic performance', sub: 'Power, speed, mobility' },
];

export const EXPERIENCE: { value: ExperienceLevel; label: string; sub: string }[] = [
  { value: 'beginner', label: 'Beginner', sub: '0–6 months of training' },
  { value: 'intermediate', label: 'Intermediate', sub: '6 months – 2 years' },
  { value: 'advanced', label: 'Advanced', sub: '2+ years' },
];

export const LOCATIONS: { value: WorkoutLocation; label: string }[] = [
  { value: 'home', label: 'At home' },
  { value: 'gym', label: 'At the gym' },
  { value: 'outdoor', label: 'Outdoor' },
  { value: 'hybrid', label: 'Mix of all' },
];

export const STYLES: { value: WorkoutStyle; label: string }[] = [
  { value: 'strength', label: 'Strength' },
  { value: 'hypertrophy', label: 'Hypertrophy' },
  { value: 'hiit', label: 'HIIT' },
  { value: 'calisthenics', label: 'Calisthenics' },
  { value: 'powerlifting', label: 'Powerlifting' },
  { value: 'crossfit', label: 'CrossFit' },
  { value: 'mobility', label: 'Mobility' },
  { value: 'mixed', label: 'Mixed' },
];

export const EQUIPMENT: { value: Equipment; label: string }[] = [
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'resistance_bands', label: 'Bands' },
  { value: 'pull_up_bar', label: 'Pull-up bar' },
  { value: 'bench', label: 'Bench' },
  { value: 'cable_machine', label: 'Cables' },
  { value: 'machines', label: 'Machines' },
  { value: 'cardio_machines', label: 'Cardio machines' },
  { value: 'full_gym', label: 'Full gym' },
  { value: 'none', label: 'No equipment' },
];

export const INJURIES = [
  'lower_back', 'upper_back', 'neck',
  'shoulder_left', 'shoulder_right', 'elbow', 'wrist',
  'hip', 'knee_left', 'knee_right', 'ankle',
];

export const INJURY_LABELS: Record<string, string> = {
  lower_back: 'Lower back',
  upper_back: 'Upper back',
  neck: 'Neck',
  shoulder_left: 'Left shoulder',
  shoulder_right: 'Right shoulder',
  elbow: 'Elbow',
  wrist: 'Wrist',
  hip: 'Hip',
  knee_left: 'Left knee',
  knee_right: 'Right knee',
  ankle: 'Ankle',
};

export const COMMON_DISLIKES = [
  'burpees', 'planks', 'lunges', 'box jumps',
  'running', 'jumping rope', 'overhead press',
];

export const DIETARY: { value: DietaryPreference; label: string }[] = [
  { value: 'omnivore', label: 'Omnivore' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'keto', label: 'Keto' },
  { value: 'paleo', label: 'Paleo' },
  { value: 'halal', label: 'Halal' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'gluten_free', label: 'Gluten-free' },
  { value: 'lactose_free', label: 'Lactose-free' },
  { value: 'no_preference', label: 'No preference' },
];

export const ONBOARDING_STEPS = [
  'gender',
  'age',
  'measurements',
  'goal',
  'experience',
  'injuries',
  'equipment',
  'location',
  'frequency',
  'style',
  'dislikes',
  'dietary',
  'review',
] as const;

export type OnboardingStepKey = (typeof ONBOARDING_STEPS)[number];
