/**
 * Active workout session store — drives the in-progress workout UI.
 * Kept in-memory only; finished sessions are persisted to Supabase.
 */
import { create } from 'zustand';

import type { Workout, WorkoutSet } from '@/types/workout';

interface WorkoutState {
  active: Workout | null;
  startedAt: number | null;
  currentExerciseIndex: number;

  start: (w: Workout) => void;
  advance: () => void;
  setBack: () => void;
  updateSet: (exerciseIndex: number, setIndex: number, patch: Partial<WorkoutSet>) => void;
  finish: () => Workout | null;
  cancel: () => void;
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  active: null,
  startedAt: null,
  currentExerciseIndex: 0,

  start: (workout) => set({ active: workout, startedAt: Date.now(), currentExerciseIndex: 0 }),

  advance: () =>
    set((s) => {
      if (!s.active) return s;
      const next = Math.min(s.currentExerciseIndex + 1, s.active.exercises.length - 1);
      return { currentExerciseIndex: next };
    }),

  setBack: () =>
    set((s) => ({ currentExerciseIndex: Math.max(0, s.currentExerciseIndex - 1) })),

  updateSet: (exerciseIndex, setIndex, patch) =>
    set((s) => {
      if (!s.active) return s;
      const exercises = s.active.exercises.map((ex, i) => {
        if (i !== exerciseIndex) return ex;
        const sets = ex.sets.map((set, j) =>
          j === setIndex ? { ...set, ...patch } : set,
        );
        return { ...ex, sets };
      });
      return { active: { ...s.active, exercises } };
    }),

  finish: () => {
    const { active } = get();
    set({ active: null, startedAt: null, currentExerciseIndex: 0 });
    return active;
  },

  cancel: () => set({ active: null, startedAt: null, currentExerciseIndex: 0 }),
}));
