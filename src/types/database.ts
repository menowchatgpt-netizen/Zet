/**
 * Strongly-typed mirror of the Supabase schema in /supabase/schema.sql.
 * Keep this in sync. (Long-term: generate via `supabase gen types typescript`.)
 */

import type {
  DietaryPreference,
  Equipment,
  ExperienceLevel,
  FitnessGoal,
  Gender,
  Unit,
  WorkoutLocation,
  WorkoutStyle,
} from './user';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          units: Unit;
          onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & {
          id: string;
          email: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
      };
      onboarding_answers: {
        Row: {
          user_id: string;
          gender: Gender;
          age: number;
          height_cm: number;
          weight_kg: number;
          goal: FitnessGoal;
          experience: ExperienceLevel;
          injuries: string[];
          equipment: Equipment[];
          location: WorkoutLocation;
          days_per_week: number;
          style: WorkoutStyle;
          disliked_exercises: string[];
          dietary: DietaryPreference[];
          updated_at: string;
        };
        Insert: Database['public']['Tables']['onboarding_answers']['Row'];
        Update: Partial<Database['public']['Tables']['onboarding_answers']['Row']>;
      };
      user_goals: {
        Row: {
          id: string;
          user_id: string;
          goal: FitnessGoal;
          target_weight_kg: number | null;
          target_date: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['user_goals']['Row'],
          'id' | 'created_at'
        > & { id?: string; created_at?: string };
        Update: Partial<Database['public']['Tables']['user_goals']['Row']>;
      };
      workout_history: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          focus: string | null;
          source: 'ai' | 'preset' | 'custom';
          data: unknown; // JSONB Workout snapshot
          created_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['workout_history']['Row'],
          'id' | 'created_at'
        > & { id?: string; created_at?: string };
        Update: Partial<Database['public']['Tables']['workout_history']['Row']>;
      };
      completed_workouts: {
        Row: {
          id: string;
          user_id: string;
          workout_id: string | null;
          title: string;
          duration_sec: number;
          total_volume_kg: number;
          data: unknown;
          completed_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['completed_workouts']['Row'],
          'id' | 'completed_at'
        > & { id?: string; completed_at?: string };
        Update: Partial<Database['public']['Tables']['completed_workouts']['Row']>;
      };
      exercise_favorites: {
        Row: {
          user_id: string;
          exercise_id: string;
          created_at: string;
        };
        Insert: Database['public']['Tables']['exercise_favorites']['Row'];
        Update: Partial<Database['public']['Tables']['exercise_favorites']['Row']>;
      };
      body_progress: {
        Row: {
          id: string;
          user_id: string;
          weight_kg: number | null;
          body_fat_pct: number | null;
          waist_cm: number | null;
          chest_cm: number | null;
          arms_cm: number | null;
          thigh_cm: number | null;
          photo_url: string | null;
          measured_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['body_progress']['Row'],
          'id' | 'measured_at'
        > & { id?: string; measured_at?: string };
        Update: Partial<Database['public']['Tables']['body_progress']['Row']>;
      };
      ai_chat_history: {
        Row: {
          id: string;
          user_id: string;
          session_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          payload: unknown | null;
          created_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['ai_chat_history']['Row'],
          'id' | 'created_at'
        > & { id?: string; created_at?: string };
        Update: Partial<Database['public']['Tables']['ai_chat_history']['Row']>;
      };
      recovery_tracking: {
        Row: {
          id: string;
          user_id: string;
          muscle_group: string;
          last_trained_at: string;
          soreness_level: number; // 0-10
          fatigue_score: number; // 0-100
          updated_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['recovery_tracking']['Row'],
          'id' | 'updated_at'
        > & { id?: string; updated_at?: string };
        Update: Partial<Database['public']['Tables']['recovery_tracking']['Row']>;
      };
      subscriptions: {
        Row: {
          user_id: string;
          tier: 'free' | 'pro' | 'elite';
          status: 'active' | 'trialing' | 'canceled' | 'past_due';
          current_period_end: string | null;
          provider: 'stripe' | 'apple' | 'google' | null;
          updated_at: string;
        };
        Insert: Database['public']['Tables']['subscriptions']['Row'];
        Update: Partial<Database['public']['Tables']['subscriptions']['Row']>;
      };
    };
  };
}
