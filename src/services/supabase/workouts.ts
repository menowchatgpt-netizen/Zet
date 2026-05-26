/** Workout history + completed sessions persistence. */
import type { CompletedWorkout, Workout } from '@/types/workout';
import { supabase } from './client';

export const workouts = {
  async listHistory(userId: string, limit = 50): Promise<Workout[]> {
    const { data, error } = await supabase
      .from('workout_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((row) => row.data as Workout);
  },

  async saveGenerated(
    userId: string,
    workout: Workout,
  ): Promise<{ id: string }> {
    const { data, error } = await supabase
      .from('workout_history')
      .insert({
        user_id: userId,
        title: workout.title,
        focus: workout.focus,
        source: workout.source,
        data: workout,
      })
      .select('id')
      .single();
    if (error) throw error;
    return { id: data.id };
  },

  async logCompleted(
    userId: string,
    completed: Omit<CompletedWorkout, 'id' | 'user_id' | 'completed_at'>,
  ): Promise<{ id: string }> {
    const { data, error } = await supabase
      .from('completed_workouts')
      .insert({
        user_id: userId,
        workout_id: completed.workout_id,
        title: completed.title,
        duration_sec: completed.duration_sec,
        total_volume_kg: completed.total_volume_kg,
        data: completed.data,
      })
      .select('id')
      .single();
    if (error) throw error;
    return { id: data.id };
  },

  async listCompleted(userId: string, limit = 50): Promise<CompletedWorkout[]> {
    const { data, error } = await supabase
      .from('completed_workouts')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: row.id,
      user_id: row.user_id,
      workout_id: row.workout_id,
      title: row.title,
      duration_sec: row.duration_sec,
      total_volume_kg: Number(row.total_volume_kg),
      data: row.data as Workout,
      completed_at: row.completed_at,
    }));
  },
};
