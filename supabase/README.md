# Supabase setup for Zet

This folder contains the production database schema for the app.

## Files

| File | Purpose |
|------|---------|
| `schema.sql`   | Tables, enums, indexes, triggers (auto-create profile on signup, `updated_at` touchers). |
| `policies.sql` | Row-Level Security policies — every table is locked to `auth.uid() = user_id`. |

## One-time setup

1. Create a project at <https://supabase.com>.
2. Open **SQL Editor → New query**, paste `schema.sql`, run it.
3. New query → paste `policies.sql`, run it.
4. Go to **Authentication → Providers**:
   - Enable **Email** (turn on "Confirm email" for prod).
   - Enable **Google** and add your OAuth credentials (see DEPLOYMENT.md).
5. **Authentication → URL Configuration**:
   - Add `zet://` and `https://auth.expo.io/@your-org/zet` as **Redirect URLs**.
6. Copy the project URL + anon key into your local `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   ```

## Tables overview

| Table | Notes |
|-------|-------|
| `profiles`            | 1:1 with `auth.users`. Auto-populated by trigger. |
| `onboarding_answers`  | 13-question intake. 1:1 with profile. |
| `user_goals`          | Multiple time-bound goals per user. |
| `workout_history`     | Generated/saved workout templates (JSONB). |
| `completed_workouts`  | Logged sessions with volume + duration. |
| `exercise_favorites`  | Saved ExerciseDB IDs. |
| `body_progress`       | Weight, body-fat, measurements, photo URL. |
| `ai_chat_history`     | One row per message, grouped by `session_id`. |
| `recovery_tracking`   | Per-muscle-group soreness/fatigue. |
| `subscriptions`       | `free` / `pro` / `elite` tiers. |

## Regenerating typed client

When you change `schema.sql`, regenerate the TS types and replace
`src/types/database.ts`:

```bash
npx supabase login
npx supabase gen types typescript --project-id YOUR_REF --schema public \
  > src/types/database.ts
```
