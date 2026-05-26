/** User & onboarding domain types. */

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export type FitnessGoal =
  | 'lose_fat'
  | 'build_muscle'
  | 'gain_strength'
  | 'improve_endurance'
  | 'general_fitness'
  | 'athletic_performance';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type WorkoutLocation = 'home' | 'gym' | 'outdoor' | 'hybrid';

export type WorkoutStyle =
  | 'strength'
  | 'hypertrophy'
  | 'hiit'
  | 'calisthenics'
  | 'powerlifting'
  | 'crossfit'
  | 'mobility'
  | 'mixed';

export type Equipment =
  | 'none'
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebell'
  | 'resistance_bands'
  | 'pull_up_bar'
  | 'bench'
  | 'cable_machine'
  | 'machines'
  | 'cardio_machines'
  | 'full_gym';

export type DietaryPreference =
  | 'omnivore'
  | 'vegetarian'
  | 'vegan'
  | 'pescatarian'
  | 'keto'
  | 'paleo'
  | 'halal'
  | 'kosher'
  | 'gluten_free'
  | 'lactose_free'
  | 'no_preference';

export type Unit = 'metric' | 'imperial';

export interface OnboardingAnswers {
  gender: Gender;
  age: number;
  height_cm: number;
  weight_kg: number;
  goal: FitnessGoal;
  experience: ExperienceLevel;
  injuries: string[]; // freeform tags: "lower_back", "knee_left", etc.
  equipment: Equipment[];
  location: WorkoutLocation;
  days_per_week: number; // 1-7
  style: WorkoutStyle;
  disliked_exercises: string[]; // exercise ids or names
  dietary: DietaryPreference[];
  units: Unit;
}

export interface UserProfile {
  id: string; // matches auth.users.id
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  onboarded: boolean;
  units: Unit;
}
