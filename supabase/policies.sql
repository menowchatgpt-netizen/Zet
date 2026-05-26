-- =====================================================================
-- Zet — Row Level Security policies
-- Every table is locked down; users can only read/write their own rows.
-- Run AFTER schema.sql.
-- =====================================================================

alter table public.profiles            enable row level security;
alter table public.onboarding_answers  enable row level security;
alter table public.user_goals          enable row level security;
alter table public.workout_history     enable row level security;
alter table public.completed_workouts  enable row level security;
alter table public.exercise_favorites  enable row level security;
alter table public.body_progress       enable row level security;
alter table public.ai_chat_history     enable row level security;
alter table public.recovery_tracking   enable row level security;
alter table public.subscriptions       enable row level security;

-- Helper macro: "owner can do everything"
-- (Postgres doesn't have macros, so we repeat the pattern.)

-- profiles: a user can read & update only their own profile.
drop policy if exists "profiles_select_own"  on public.profiles;
drop policy if exists "profiles_update_own"  on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- onboarding_answers
drop policy if exists "onboarding_owner_all" on public.onboarding_answers;
create policy "onboarding_owner_all" on public.onboarding_answers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- user_goals
drop policy if exists "goals_owner_all" on public.user_goals;
create policy "goals_owner_all" on public.user_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- workout_history
drop policy if exists "workout_history_owner_all" on public.workout_history;
create policy "workout_history_owner_all" on public.workout_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- completed_workouts
drop policy if exists "completed_workouts_owner_all" on public.completed_workouts;
create policy "completed_workouts_owner_all" on public.completed_workouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- exercise_favorites
drop policy if exists "favorites_owner_all" on public.exercise_favorites;
create policy "favorites_owner_all" on public.exercise_favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- body_progress
drop policy if exists "body_progress_owner_all" on public.body_progress;
create policy "body_progress_owner_all" on public.body_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ai_chat_history
drop policy if exists "chat_owner_all" on public.ai_chat_history;
create policy "chat_owner_all" on public.ai_chat_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- recovery_tracking
drop policy if exists "recovery_owner_all" on public.recovery_tracking;
create policy "recovery_owner_all" on public.recovery_tracking
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- subscriptions: users can read their own; only service role can write.
drop policy if exists "subs_select_own" on public.subscriptions;
create policy "subs_select_own" on public.subscriptions
  for select using (auth.uid() = user_id);
-- (insert/update via server-side webhooks using service_role key — no policy needed)
