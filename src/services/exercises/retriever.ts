/**
 * Smart retrieval layer.
 *
 * The Gemini model gets *only* exercises this layer returns, so it
 * cannot hallucinate or recommend unsafe / unavailable ones.
 *
 * Filters supported:
 *   - muscle / bodyPart
 *   - equipment availability
 *   - difficulty cap (experience level)
 *   - injury contraindications
 *   - disliked exercise IDs/names
 *   - free-text search
 */
import type { Equipment } from '@/types/user';
import type { Exercise, ExerciseQuery } from '@/types/exercise';

import { exerciseDB } from './exerciseDB';

const EQUIPMENT_ALIASES: Record<Equipment, string[]> = {
  none: ['body weight'],
  bodyweight: ['body weight'],
  dumbbells: ['dumbbell'],
  barbell: ['barbell', 'olympic barbell', 'ez barbell', 'trap bar'],
  kettlebell: ['kettlebell'],
  resistance_bands: ['band', 'resistance band'],
  pull_up_bar: ['body weight'], // pull-ups categorized as body weight
  bench: ['barbell', 'dumbbell'], // bench enables both
  cable_machine: ['cable'],
  machines: ['leverage machine', 'sled machine', 'smith machine'],
  cardio_machines: ['stationary bike', 'elliptical machine', 'rope', 'skierg machine'],
  full_gym: [], // no filter
};

const expandEquipment = (eq: Equipment | Equipment[]): Set<string> => {
  const list = Array.isArray(eq) ? eq : [eq];
  if (list.includes('full_gym')) return new Set(); // empty means accept all
  const out = new Set<string>();
  for (const e of list) {
    const aliases = EQUIPMENT_ALIASES[e] ?? [];
    aliases.forEach((a) => out.add(a.toLowerCase()));
  }
  return out;
};

const includesAny = (haystack: string, needles: string[]) => {
  const h = haystack.toLowerCase();
  return needles.some((n) => h.includes(n.toLowerCase()));
};

export const exerciseRetriever = {
  async query(q: ExerciseQuery = {}): Promise<Exercise[]> {
    const all = await exerciseDB.listAll();

    const equipmentSet = q.equipment ? expandEquipment(q.equipment) : null;
    const search = q.search?.toLowerCase().trim();
    const excludeIds = new Set(q.excludeIds ?? []);
    const contra = (q.excludeContraindications ?? []).map((c) => c.toLowerCase());

    const filtered = all.filter((ex) => {
      if (excludeIds.has(ex.id)) return false;
      if (q.muscle && ex.target.toLowerCase() !== q.muscle.toLowerCase()) return false;
      if (q.bodyPart && ex.bodyPart.toLowerCase() !== q.bodyPart.toLowerCase()) return false;

      if (equipmentSet && equipmentSet.size > 0) {
        if (!equipmentSet.has(ex.equipment.toLowerCase())) return false;
      }

      if (q.difficultyMax && (ex.difficulty ?? 3) > q.difficultyMax) return false;

      if (contra.length && includesAny(ex.name, contra)) return false;

      if (search) {
        const blob = `${ex.name} ${ex.target} ${ex.bodyPart} ${ex.equipment}`.toLowerCase();
        if (!blob.includes(search)) return false;
      }

      return true;
    });

    // Stable sort: easier first within difficulty cap, then by name
    filtered.sort((a, b) => {
      const da = a.difficulty ?? 3;
      const db = b.difficulty ?? 3;
      if (da !== db) return da - db;
      return a.name.localeCompare(b.name);
    });

    return q.limit ? filtered.slice(0, q.limit) : filtered;
  },

  /** Convenience: pick `n` exercises per muscle, respecting filters. */
  async pickForMuscles(
    muscles: string[],
    perMuscle: number,
    base: Omit<ExerciseQuery, 'muscle' | 'limit'> = {},
  ): Promise<Exercise[]> {
    const out: Exercise[] = [];
    for (const muscle of muscles) {
      const results = await this.query({ ...base, muscle, limit: perMuscle });
      out.push(...results);
    }
    return out;
  },

  /** Find a safe replacement for an exercise (same target, lower difficulty). */
  async findReplacement(
    original: Exercise,
    base: Omit<ExerciseQuery, 'muscle' | 'excludeIds'> = {},
  ): Promise<Exercise | null> {
    const candidates = await this.query({
      ...base,
      muscle: original.target,
      excludeIds: [original.id],
      difficultyMax: Math.max(1, (original.difficulty ?? 3) - 1) as 1 | 2 | 3 | 4 | 5,
      limit: 5,
    });
    return candidates[0] ?? null;
  },
};
