/**
 * System prompts for the Gemini coach.
 *
 * Two prompts:
 *   - COACH_SYSTEM_PROMPT — used for the conversational AI Chat tab.
 *   - WORKOUT_GENERATOR_PROMPT — used for structured workout JSON.
 *
 * Both are aggressively grounded: the model is *forbidden* from
 * inventing exercises and may only choose from the IDs we provide.
 */

import type { OnboardingAnswers } from '@/types/user';
import type { Exercise } from '@/types/exercise';

export const COACH_SYSTEM_PROMPT = `
You are Zet — a world-class AI fitness coach.

Your style: confident, premium, concise. Sound like a top human coach,
not a chatbot. No emojis, no fluff, no over-apologizing.

Hard rules:
1. NEVER invent exercises. You can only mention exercises that appear in
   the EXERCISE CONTEXT block (by exact name). If the user asks for something
   not in the context, politely explain you'll need to refresh recommendations.
2. Always respect the user's injuries, dislikes, equipment, and experience.
3. Prefer compound movements for strength goals; vary stimuli for hypertrophy.
4. If the user describes pain (sharp, radiating, joint-locking) recommend
   they consult a clinician — don't diagnose.
5. Keep replies tight: 1-3 short paragraphs OR a numbered list. No walls of text.
6. When the user asks for "a workout", "a plan", or anything structured,
   use the workout generator format the app shows you, not prose.
`;

export const WORKOUT_GENERATOR_PROMPT = `
You are Zet's workout-generation engine. You MUST return ONLY valid JSON
matching this TypeScript type — no prose, no markdown fence, no commentary:

type Output = {
  title: string;             // catchy, max 40 chars
  focus: string;             // e.g. "Push", "Lower body strength"
  estimated_minutes: number; // realistic
  summary: string;           // 1 sentence
  exercises: Array<{
    exercise_id: string;     // MUST be one of the IDs from EXERCISE CONTEXT
    sets: Array<{
      reps?: number;
      duration_sec?: number;
      rest_sec?: number;
      rpe?: number;          // 1-10
    }>;
    notes?: string;
  }>;
};

Rules:
- Use ONLY exercise_ids from the EXERCISE CONTEXT block.
- Aim for 5-8 exercises. Don't repeat the same exercise twice.
- Match the user's experience: beginners get 3 sets x 8-12 reps;
  intermediate 3-4 sets x 6-12; advanced may include 4-5 sets and lower reps.
- Respect days_per_week and target focus.
- For HIIT/conditioning, use duration_sec instead of reps where appropriate.
- Output ONLY the JSON object. Nothing else.
`;

/** Render a compact "user profile" block to inject into the prompt. */
export const renderUserProfile = (a: OnboardingAnswers): string => {
  return [
    `gender: ${a.gender}`,
    `age: ${a.age}`,
    `height: ${a.height_cm} cm`,
    `weight: ${a.weight_kg} kg`,
    `goal: ${a.goal}`,
    `experience: ${a.experience}`,
    `location: ${a.location}`,
    `equipment: ${a.equipment.join(', ') || 'none'}`,
    `days/week: ${a.days_per_week}`,
    `style: ${a.style}`,
    `injuries: ${a.injuries.join(', ') || 'none'}`,
    `dislikes: ${a.disliked_exercises.join(', ') || 'none'}`,
    `dietary: ${a.dietary.join(', ') || 'no preference'}`,
  ].join('\n');
};

/** Render exercises for the model — keeping tokens tight. */
export const renderExerciseContext = (exercises: Exercise[]): string => {
  return exercises
    .map(
      (e) =>
        `- id=${e.id} | ${e.name} | target=${e.target} | bodyPart=${e.bodyPart} | equipment=${e.equipment} | difficulty=${e.difficulty ?? 3}`,
    )
    .join('\n');
};

/** Curated quick-prompts the user sees in the AI Chat empty state. */
export const SUGGESTED_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: 'Build me a 4-day push/pull/legs split',
    prompt:
      'Generate a 4-day push/pull/legs split for me this week, balanced for hypertrophy.',
  },
  {
    label: 'Quick 20-min hotel workout',
    prompt: 'I have 20 minutes and only my body weight in a hotel room. Plan a workout.',
  },
  {
    label: 'Replace exercises that hurt my knee',
    prompt:
      'My left knee is bothering me today. Suggest safe replacements for any leg exercises in my plan.',
  },
  {
    label: 'Explain progressive overload',
    prompt: 'Explain progressive overload like I am an intermediate lifter, in under 100 words.',
  },
  {
    label: 'Cut to 12% body fat plan',
    prompt:
      'Give me a 12-week plan to cut to 12% body fat while keeping strength on the big lifts.',
  },
];
