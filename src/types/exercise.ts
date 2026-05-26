/** Exercise + workout domain types. */

import type { Equipment } from './user';

export interface Exercise {
  id: string;
  name: string;
  bodyPart: string;
  target: string; // primary muscle
  secondaryMuscles: string[];
  equipment: string;
  gifUrl?: string;
  instructions: string[];
  /** Heuristic difficulty 1-5 added by our retriever */
  difficulty?: 1 | 2 | 3 | 4 | 5;
  /** Tags inferred for safety / injury filtering */
  contraindications?: string[];
}

export interface ExerciseQuery {
  muscle?: string;
  bodyPart?: string;
  equipment?: Equipment | Equipment[];
  difficultyMax?: 1 | 2 | 3 | 4 | 5;
  excludeContraindications?: string[];
  excludeIds?: string[];
  search?: string;
  limit?: number;
}
