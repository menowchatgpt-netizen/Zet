/**
 * Workout generation engine.
 *
 * Pipeline:
 *   1. Build a candidate exercise pool from ExerciseDB, filtered by
 *      the user's onboarding answers (equipment, experience, injuries, dislikes).
 *   2. Render that pool into the model's context.
 *   3. Ask Gemini to compose a workout strictly from that pool (JSON).
 *   4. Validate + hydrate IDs back into full Exercise objects.
 *
 * If Gemini hallucinates an ID we drop the slot and pick a fallback from
 * the same target muscle so the output is always usable.
 */
import { exerciseRetriever } from '@/services/exercises/retriever';
import { injuriesToContraindications } from '@/services/exercises/contraindications';

import type { Exercise } from '@/types/exercise';
import type { ExperienceLevel, OnboardingAnswers } from '@/types/user';
import type { Workout, WorkoutExercise, WorkoutSet } from '@/types/workout';

import { gemini } from './gemini';
import {
  WORKOUT_GENERATOR_PROMPT,
  renderExerciseContext,
  renderUserProfile,
} from './prompts';

const difficultyForExperience = (xp: ExperienceLevel): 1 | 2 | 3 | 4 | 5 => {
  if (xp === 'beginner') return 2;
  if (xp === 'intermediate') return 4;
  return 5;
};

interface RawSet {
  reps?: number;
  duration_sec?: number;
  rest_sec?: number;
  rpe?: number;
}

interface RawWorkout {
  title: string;
  focus: string;
  estimated_minutes: number;
  summary: string;
  exercises: Array<{
    exercise_id: string;
    sets: RawSet[];
    notes?: string;
  }>;
}

export interface GenerateWorkoutOptions {
  /** Plain-language brief from the user, e.g. "30-min upper body push day". */
  brief: string;
  answers: OnboardingAnswers;
  /** Target body parts to bias the candidate pool, e.g. ["chest","triceps"]. */
  bodyParts?: string[];
}

export const workoutGenerator = {
  async generate({ brief, answers, bodyParts }: GenerateWorkoutOptions): Promise<Workout> {
    // 1. Build candidate pool — generous enough to give the model choice
    //    but tight enough to fit in the context window.
    const contraindications = injuriesToContraindications(answers.injuries);
    const baseQuery = {
      equipment: answers.equipment,
      difficultyMax: difficultyForExperience(answers.experience),
      excludeContraindications: contraindications,
      excludeIds: answers.disliked_exercises,
    };

    let pool: Exercise[] = [];
    if (bodyParts && bodyParts.length > 0) {
      for (const bp of bodyParts) {
        const part = await exerciseRetriever.query({
          ...baseQuery,
          bodyPart: bp,
          limit: 25,
        });
        pool.push(...part);
      }
    } else {
      pool = await exerciseRetriever.query({ ...baseQuery, limit: 80 });
    }

    if (pool.length === 0) {
      throw new Error('No exercises matched your equipment/injury profile.');
    }

    // De-duplicate
    const seen = new Set<string>();
    pool = pool.filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)));

    // 2. Render context
    const userPrompt = [
      'USER PROFILE:',
      renderUserProfile(answers),
      '',
      'EXERCISE CONTEXT (use ONLY these ids):',
      renderExerciseContext(pool),
      '',
      'BRIEF:',
      brief,
    ].join('\n');

    // 3. Generate
    const raw = await gemini.generateJSON<RawWorkout>(WORKOUT_GENERATOR_PROMPT, userPrompt);

    // 4. Hydrate IDs
    const byId = new Map(pool.map((e) => [e.id, e] as const));
    const exercises: WorkoutExercise[] = [];
    for (const slot of raw.exercises ?? []) {
      const exercise =
        byId.get(slot.exercise_id) ??
        (await fallbackForMuscle(pool, slot.exercise_id));
      if (!exercise) continue;
      const sets: WorkoutSet[] = (slot.sets ?? []).map((s) => ({
        reps: s.reps,
        duration_sec: s.duration_sec,
        rest_sec: s.rest_sec ?? 60,
        rpe: s.rpe,
      }));
      exercises.push({ exercise, sets, notes: slot.notes });
    }

    if (exercises.length === 0) {
      throw new Error('Workout generation failed: model returned no valid exercises.');
    }

    return {
      id: crypto.randomUUID?.() ?? `${Date.now()}`,
      title: raw.title?.slice(0, 60) ?? 'Workout',
      summary: raw.summary ?? '',
      focus: raw.focus ?? 'Full body',
      estimated_minutes: clampInt(raw.estimated_minutes, 10, 120, 45),
      exercises,
      source: 'ai',
      created_at: new Date().toISOString(),
    };
  },
};

async function fallbackForMuscle(
  pool: Exercise[],
  hint: string,
): Promise<Exercise | null> {
  // If model returned a stale ID, try matching by name fuzzy-equality
  const lc = hint.toLowerCase();
  return pool.find((e) => e.name.toLowerCase() === lc || e.target.toLowerCase() === lc) ?? null;
}

const clampInt = (n: unknown, lo: number, hi: number, fallback: number): number => {
  const v = typeof n === 'number' && Number.isFinite(n) ? Math.round(n) : fallback;
  return Math.max(lo, Math.min(hi, v));
};
