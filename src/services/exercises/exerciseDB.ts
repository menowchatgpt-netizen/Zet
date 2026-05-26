/**
 * ExerciseDB API wrapper.
 * Docs: https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb
 *
 * We deliberately fetch the full list once and cache it for 7 days.
 * All filtering then happens locally — fast, free, and offline-friendly.
 */
import { env } from '@/config/env';
import type { Exercise } from '@/types/exercise';
import { cacheGet, cacheSet, CACHE_TTL } from './cache';

const BASE = `https://${env.exerciseDB.host}`;
const headers = {
  'X-RapidAPI-Key': env.exerciseDB.key,
  'X-RapidAPI-Host': env.exerciseDB.host,
};

interface RawExercise {
  id: string;
  name: string;
  bodyPart: string;
  target: string;
  secondaryMuscles?: string[];
  equipment: string;
  gifUrl?: string;
  instructions?: string[];
}

const toExercise = (raw: RawExercise): Exercise => ({
  id: raw.id,
  name: raw.name,
  bodyPart: raw.bodyPart,
  target: raw.target,
  secondaryMuscles: raw.secondaryMuscles ?? [],
  equipment: raw.equipment,
  gifUrl: raw.gifUrl,
  instructions: raw.instructions ?? [],
  difficulty: heuristicDifficulty(raw),
});

/**
 * Rough difficulty scoring from name + equipment.
 * Far from perfect, but consistent enough to filter beginners away
 * from "snatch", "muscle-up", etc.
 */
function heuristicDifficulty(raw: RawExercise): 1 | 2 | 3 | 4 | 5 {
  const n = raw.name.toLowerCase();
  if (/snatch|muscle.?up|planche|front lever|pistol|olympic|handstand/.test(n)) return 5;
  if (/clean|jerk|deadlift|squat.+barbell|deficit|bulgarian/.test(n)) return 4;
  if (/barbell|bench press|overhead press|pull.?up|row/.test(n)) return 3;
  if (/dumbbell|kettlebell|cable/.test(n)) return 2;
  return 1;
}

export const exerciseDB = {
  /** Full exercise list (cached 7 days). */
  async listAll(): Promise<Exercise[]> {
    const cacheKey = 'all';
    const cached = await cacheGet<Exercise[]>(cacheKey);
    if (cached) return cached;

    if (!env.exerciseDB.key) {
      // Graceful fallback so the app still runs without the key in dev
      return [];
    }

    const res = await fetch(`${BASE}/exercises?limit=2000`, { headers });
    if (!res.ok) {
      throw new Error(`ExerciseDB error ${res.status}`);
    }
    const json = (await res.json()) as RawExercise[];
    const list = json.map(toExercise);
    await cacheSet(cacheKey, list, CACHE_TTL.long);
    return list;
  },

  async listBodyParts(): Promise<string[]> {
    const cacheKey = 'body_parts';
    const cached = await cacheGet<string[]>(cacheKey);
    if (cached) return cached;

    const res = await fetch(`${BASE}/exercises/bodyPartList`, { headers });
    if (!res.ok) throw new Error(`ExerciseDB error ${res.status}`);
    const json = (await res.json()) as string[];
    await cacheSet(cacheKey, json, CACHE_TTL.long);
    return json;
  },

  async getById(id: string): Promise<Exercise | null> {
    const all = await this.listAll();
    return all.find((e) => e.id === id) ?? null;
  },
};
