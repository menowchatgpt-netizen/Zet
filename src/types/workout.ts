import type { Exercise } from './exercise';

export interface WorkoutSet {
  reps?: number;
  weight_kg?: number;
  duration_sec?: number;
  rpe?: number; // 1-10
  rest_sec?: number;
  completed?: boolean;
}

export interface WorkoutExercise {
  exercise: Exercise;
  sets: WorkoutSet[];
  notes?: string;
}

export interface Workout {
  id: string;
  title: string;
  summary: string;
  /** Primary focus, e.g. "Upper body", "Push", "Full body HIIT" */
  focus: string;
  estimated_minutes: number;
  exercises: WorkoutExercise[];
  /** Source of generation — useful for analytics */
  source: 'ai' | 'preset' | 'custom';
  created_at: string;
}

export interface CompletedWorkout {
  id: string;
  user_id: string;
  workout_id: string | null;
  title: string;
  duration_sec: number;
  total_volume_kg: number;
  data: Workout; // snapshot
  completed_at: string;
}
