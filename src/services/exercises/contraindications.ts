/**
 * Heuristic injury → exercise filter map.
 *
 * The AI uses this to remove unsafe exercises BEFORE they enter the
 * model context, so the model can't recommend them even if it wanted to.
 *
 * Keys are normalized injury tags collected during onboarding.
 * Values are substrings tested (case-insensitive) against
 * `target` / `bodyPart` / `name` / `equipment`.
 */

export const INJURY_RULES: Record<string, { matches: string[] }> = {
  lower_back: {
    matches: [
      'deadlift',
      'good morning',
      'bent-over row',
      'romanian deadlift',
      'back extension',
    ],
  },
  upper_back: {
    matches: ['barbell row', 'pendlay row'],
  },
  knee_left: { matches: ['pistol squat', 'jump squat', 'box jump', 'lunge'] },
  knee_right: { matches: ['pistol squat', 'jump squat', 'box jump', 'lunge'] },
  knee: { matches: ['pistol squat', 'jump squat', 'box jump', 'deep squat'] },
  shoulder_left: {
    matches: ['behind the neck', 'upright row', 'overhead press', 'snatch'],
  },
  shoulder_right: {
    matches: ['behind the neck', 'upright row', 'overhead press', 'snatch'],
  },
  shoulder: {
    matches: ['behind the neck', 'upright row', 'overhead press', 'snatch'],
  },
  wrist: { matches: ['handstand', 'planche', 'front lever'] },
  elbow: { matches: ['skullcrusher', 'preacher curl'] },
  neck: { matches: ['behind the neck', 'neck'] },
  hip: { matches: ['deep squat', 'pistol squat', 'sumo'] },
  ankle: { matches: ['box jump', 'jump rope', 'plyometric'] },
};

export function injuriesToContraindications(injuries: string[]): string[] {
  const set = new Set<string>();
  for (const inj of injuries) {
    const rule = INJURY_RULES[inj.toLowerCase()];
    if (rule) for (const m of rule.matches) set.add(m.toLowerCase());
  }
  return Array.from(set);
}
