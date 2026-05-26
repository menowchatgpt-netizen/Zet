-- =====================================================================
-- Zet — Supabase schema
-- Premium AI fitness app — full database schema with RLS.
--
-- Run this once against a fresh Supabase project, then run policies.sql.
-- Or run them together via `supabase db push`.
-- =====================================================================

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
do $$ begin
  create type gender_t as enum ('male','female','other','prefer_not_to_say');
exception when duplicate_object then null; end $$;

do $$ begin
  create type fitness_goal_t as enum (
    'lose_fat','build_muscle','gain_strength','improve_endurance',
    'general_fitness','athletic_performance'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type experience_t as enum ('beginner','intermediate','advanced');
exception when duplicate_object then null; end $$;

do $$ begin
  create type workout_location_t as enum ('home','gym','outdoor','hybrid');
exception when duplicate_object then null; end $$;

do $$ begin
  create type workout_style_t as enum (
    'strength','hypertrophy','hiit','calisthenics','powerlifting',
    'crossfit','mobility','mixed'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type units_t as enum ('metric','imperial');
exception when duplicate_object then null; end $$;

do $$ begin
  create type chat_role_t as enum ('user','assistant','system');
exception when duplicate_object then null; end $$;

do $$ begin
  create type workout_source_t as enum ('ai','preset','custom');
exception when duplicate_object then null; end $$;

do $$ begin
  create type sub_tier_t as enum ('free','pro','elite');
exception when duplicate_object then null; end $$;

do $$ begin
  create type sub_status_t as enum ('active','trialing','canceled','past_due');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- profiles — 1:1 with auth.users
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  units units_t not null default 'metric',
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------
-- onboarding_answers — 1:1 with profiles
-- ---------------------------------------------------------------------
create table if not exists public.onboarding_answers (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  gender gender_t not null,
  age int not null check (age between 10 and 120),
  height_cm numeric(5,1) not null check (height_cm between 80 and 260),
  weight_kg numeric(5,1) not null check (weight_kg between 25 and 400),
  goal fitness_goal_t not null,
  experience experience_t not null,
  injuries text[] not null default '{}',
  equipment text[] not null default '{}',
  location workout_location_t not null,
  days_per_week int not null check (days_per_week between 1 and 7),
  style workout_style_t not null,
  disliked_exercises text[] not null default '{}',
  dietary text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- user_goals — discrete, time-bound goals
-- ---------------------------------------------------------------------
create table if not exists public.user_goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  goal fitness_goal_t not null,
  target_weight_kg numeric(5,1),
  target_date date,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists user_goals_user_idx on public.user_goals(user_id);

-- ---------------------------------------------------------------------
-- workout_history — generated/saved workouts (templates)
-- ---------------------------------------------------------------------
create table if not exists public.workout_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  focus text,
  source workout_source_t not null default 'ai',
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists workout_history_user_idx on public.workout_history(user_id, created_at desc);

-- ---------------------------------------------------------------------
-- completed_workouts — actual sessions the user finished
-- ---------------------------------------------------------------------
create table if not exists public.completed_workouts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  workout_id uuid references public.workout_history(id) on delete set null,
  title text not null,
  duration_sec int not null default 0,
  total_volume_kg numeric(10,2) not null default 0,
  data jsonb not null,
  completed_at timestamptz not null default now()
);
create index if not exists completed_workouts_user_idx on public.completed_workouts(user_id, completed_at desc);

-- ---------------------------------------------------------------------
-- exercise_favorites
-- ---------------------------------------------------------------------
create table if not exists public.exercise_favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

-- ---------------------------------------------------------------------
-- body_progress — measurements + photos
-- ---------------------------------------------------------------------
create table if not exists public.body_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  weight_kg numeric(5,1),
  body_fat_pct numeric(4,1),
  waist_cm numeric(5,1),
  chest_cm numeric(5,1),
  arms_cm numeric(5,1),
  thigh_cm numeric(5,1),
  photo_url text,
  measured_at timestamptz not null default now()
);
create index if not exists body_progress_user_idx on public.body_progress(user_id, measured_at desc);

-- ---------------------------------------------------------------------
-- ai_chat_history — every AI message, grouped by session
-- ---------------------------------------------------------------------
create table if not exists public.ai_chat_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid not null,
  role chat_role_t not null,
  content text not null,
  payload jsonb,
  created_at timestamptz not null default now()
);
create index if not exists ai_chat_history_session_idx on public.ai_chat_history(session_id, created_at);
create index if not exists ai_chat_history_user_idx on public.ai_chat_history(user_id, created_at desc);

-- ---------------------------------------------------------------------
-- recovery_tracking — per-muscle-group fatigue
-- ---------------------------------------------------------------------
create table if not exists public.recovery_tracking (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  muscle_group text not null,
  last_trained_at timestamptz not null default now(),
  soreness_level int not null default 0 check (soreness_level between 0 and 10),
  fatigue_score int not null default 0 check (fatigue_score between 0 and 100),
  updated_at timestamptz not null default now(),
  unique(user_id, muscle_group)
);

-- ---------------------------------------------------------------------
-- subscriptions
-- ---------------------------------------------------------------------
create table if not exists public.subscriptions (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  tier sub_tier_t not null default 'free',
  status sub_status_t not null default 'active',
  current_period_end timestamptz,
  provider text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$ begin
  create trigger trg_profiles_updated before update on public.profiles
    for each row execute procedure public.touch_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger trg_onboarding_updated before update on public.onboarding_answers
    for each row execute procedure public.touch_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger trg_recovery_updated before update on public.recovery_tracking
    for each row execute procedure public.touch_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger trg_subs_updated before update on public.subscriptions
    for each row execute procedure public.touch_updated_at();
exception when duplicate_object then null; end $$;
