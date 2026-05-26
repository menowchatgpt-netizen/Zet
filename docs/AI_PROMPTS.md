# Example AI prompts

The actual system prompts live in `src/services/ai/prompts.ts`. This doc
shows how those prompts behave end-to-end with concrete examples.

## Chat coach

**System (excerpt):**

> You are Zet — a world-class AI fitness coach.
> Hard rules: never invent exercises, only mention exercises that appear
> in the EXERCISE CONTEXT block by exact name…

**Example user**:

> I have 30 minutes, only dumbbells, and a sore left knee. What should I
> do today?

**Example response (real shape):**

> Today I'd run an upper-body push session — your knee gets a full pass.
>
> 1. Dumbbell bench press — 3 × 8
> 2. Dumbbell shoulder press — 3 × 10
> 3. Dumbbell row (one arm) — 3 × 10
> 4. Dumbbell skullcrusher — 3 × 12
> 5. Plank — 3 × 30s
>
> Rest 60–90s. Stop a rep shy of failure. If anything pinches, swap to a
> machine variant tomorrow.

## Workout generator (JSON)

**System (excerpt):**

> You are Zet's workout-generation engine. Return ONLY valid JSON…

**User context (rendered automatically):**

```
USER PROFILE:
gender: male
age: 28
goal: build_muscle
experience: intermediate
location: gym
equipment: barbell, dumbbells, cable_machine
days/week: 4
style: hypertrophy
injuries: none
dislikes: burpees

EXERCISE CONTEXT (use ONLY these ids):
- id=0001 | barbell bench press | target=pectorals | equipment=barbell | difficulty=3
- id=0002 | dumbbell bench press | target=pectorals | equipment=dumbbell | difficulty=2
- id=0003 | cable chest fly | target=pectorals | equipment=cable | difficulty=2
... 60 more …

BRIEF:
Push day, 60 minutes, hypertrophy focus.
```

**Expected response (validated by `workoutGenerator.ts`):**

```json
{
  "title": "Hypertrophy Push",
  "focus": "Push",
  "estimated_minutes": 60,
  "summary": "Compound press emphasis with isolation finishers for chest, shoulders, triceps.",
  "exercises": [
    {
      "exercise_id": "0001",
      "sets": [
        { "reps": 6, "rest_sec": 120, "rpe": 8 },
        { "reps": 6, "rest_sec": 120, "rpe": 9 },
        { "reps": 6, "rest_sec": 120, "rpe": 9 },
        { "reps": 8, "rest_sec": 120, "rpe": 8 }
      ]
    },
    { "exercise_id": "0003", "sets": [
      { "reps": 12, "rest_sec": 60 },
      { "reps": 12, "rest_sec": 60 },
      { "reps": 12, "rest_sec": 60 }
    ]}
  ]
}
```

The hydrator then maps `exercise_id` → full `Exercise` from the same
candidate pool. Any unknown id is replaced via `fallbackForMuscle()`
or dropped if no match exists.

## Suggested prompts (chat empty state)

These render as tappable cards in `app/(tabs)/ai-chat.tsx`:

1. *Build me a 4-day push/pull/legs split*
2. *Quick 20-min hotel workout*
3. *Replace exercises that hurt my knee*
4. *Explain progressive overload*
5. *Cut to 12% body fat plan*

Edit the array `SUGGESTED_PROMPTS` in `src/services/ai/prompts.ts` to
customize.

## Tuning tips

- Lower `temperature` for more deterministic plans (current: 0.6 chat,
  0.3 JSON).
- For longer explanations, bump `maxOutputTokens` in `gemini.ts`.
- To force the model toward specific muscles, pass `bodyParts` to
  `workoutGenerator.generate()` — the candidate pool will pre-bias.
