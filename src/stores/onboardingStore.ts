/**
 * Local-only state for the onboarding flow. We collect answers
 * across ~13 screens, then commit them to Supabase on the final step.
 *
 * Persisted to AsyncStorage via Zustand `persist` middleware so we
 * don't lose progress if the user backgrounds the app.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { OnboardingAnswers } from '@/types/user';

type Draft = Partial<OnboardingAnswers>;

interface OnboardingState {
  draft: Draft;
  step: number;
  setAnswer: <K extends keyof OnboardingAnswers>(key: K, value: OnboardingAnswers[K]) => void;
  setStep: (n: number) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      draft: {},
      step: 0,
      setAnswer: (key, value) =>
        set((s) => ({ draft: { ...s.draft, [key]: value } as Draft })),
      setStep: (step) => set({ step }),
      reset: () => set({ draft: {}, step: 0 }),
    }),
    {
      name: 'zet.onboarding.v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** Type-safe assertion: returns answers if all required keys are present. */
export const isOnboardingComplete = (d: Draft): d is OnboardingAnswers => {
  const required: (keyof OnboardingAnswers)[] = [
    'gender', 'age', 'height_cm', 'weight_kg', 'goal', 'experience',
    'injuries', 'equipment', 'location', 'days_per_week', 'style',
    'disliked_exercises', 'dietary', 'units',
  ];
  return required.every((k) => d[k] !== undefined);
};
